---
title: How to cut your GitHub Actions bill by 80% during the next GitHub outage
date: 2026-12-22
summary: Move your CI runners to your own AWS account with RunsOn, in 11 steps.
---

Can’t work because [GitHub Actions is down](https://mrshu.github.io/github-statuses/)? [You’re not alone](https://www.theregister.com/software/2026/04/29/mitchell-hashimoto-says-github-no-longer-for-serious-work/5227505). This is a great time to look at your GHA bill, realize how much you’re overpaying, and move your CI runners off GitHub.

Before we dive in:

- This probably won’t fix the outage for you (unless the outage is exclusively affecting GitHub’s runners).
- This is an AWS BYOC guide. For GCP, see [Robert Sahlin’s](https://robertsahlin.substack.com/p/how-we-cut-our-github-actions-bill).

Why BYOC vs a hosted service like Blacksmith? First, there’s cost: compute costs ~4–7× less per minute on x64 Linux, ~2.5× less on ARM. Then, there’s security: since your CI secrets are decrypted on the runner, keeping the runner in your AWS account means one less vendor to worry about. The cherry on top is keeping your network and billing setup.

**Per-minute price for x64 Linux**

| vCPU | Blacksmith | RunsOn (AWS spot, us-east-1) | Blacksmith costs |
| ---- | ---------- | ---------------------------- | ---------------- |
| 2    | $0.004     | $0.0009                      | ~4.5× more       |
| 4    | $0.008     | $0.0016                      | ~5× more         |
| 8    | $0.016     | $0.0022                      | ~7× more         |

The downside is typically more work and configuration, which is where [RunsOn](https://runs-on.com/) comes in. It lets you host your runners on AWS as ephemeral EC2 instances, at an ~87% discount vs Actions (4 vCPU x64, spot **$0.0016**/min vs github-hosted 4 vCPU $0.0120).

Let’s dive in.

1. **Pick a pilot workflow.** For instance, the job that uses the most minutes.

2. **Record a baseline and set pass criteria.** p50 and p90 run time, queue time, test failures, and cost per run.

3. **Create a separate AWS account for CI (optional but recommended).** A separate account keeps that code away from your data and your IAM roles. It also keeps the CI bill, budgets and Spot quotas apart.

4. **Raise the EC2 quotas in that account.** Calculate the peak vCPU: jobs at the same time × vCPU per job × runs that overlap.

5. **Get a RunsOn license.** Count your jobs per month: jobs per run × runs per day × 30. Pick the tier on [runs-on.com/pricing](https://runs-on.com/pricing/).

6. **Deploy the RunsOn CloudFormation stack.** [This step](https://runs-on.com/quickstart/) takes about 10 minutes.

   - `GithubOrganization` Your organization name.
   - `LicenseKey` The key from step 5.
   - `EmailAddress` A team alias. Confirm the SNS email after the stack is created.
   - `Private: false` Runners get public IPs, so you pay for no NAT gateway. Use `always` only if a target needs a fixed egress IP.
   - `SSHAllowed: false`
   - `EnableCacheIsolation: true` A job can then read only its own repository’s cache.
   - `S3CacheExpirationInDays: 10` GitHub removes cache entries after 7 days without use, so 10 days covers that.
   - `AppBudgetDailyUsd` An alert on the daily control plane spend, e.g. 30.

7. **Register and install the GitHub App.** Register a GitHub App in your GitHub Organization, select the pilot repository, and fix any items under “Needs action” on the RunsOn status page.

8. **Put the runner choice behind a repository variable.** Makes it easy to revert the change. If you add this line to your workflow:

   ```yaml
   runs-on: ${{ vars.CI_RUNNER == 'runs-on' && format('runs-on={0}/runner=2cpu-linux-x64/spot=true/extras=s3-cache', github.run_id) || 'ubuntu-latest' }}
   ```

   then you can revert to GitHub runners by running a command like `gh variable delete CI_RUNNER --repo <org>/<repo>`.

9. **Point the cache at S3 to make the runners fast.** Add the RunsOn action as a step after checkout:

   ```yaml
   - name: RunsOn cache
     if: ${{ runner.environment == 'self-hosted' }}
     uses: runs-on/action@v2 # pin to a commit SHA
   ```

   It sends `actions/cache` to the S3 cache in your account. The `if` line skips it on GitHub-hosted runners. **Pin the action to a commit SHA**. Merge the change. While the variable is not set, nothing changes.

10. **Measure the pilot for a week, or run a backtest if your volume is small (and you want to move fast).** Activate the stack’s cost allocation tag in AWS Billing. Filter Cost Explorer by that tag, group by service, and add the account’s untagged S3 and data transfer costs. Divide by the run count, and compare with the baseline from step 2.

11. **Move all of your other jobs.** Use the same variable in each repo, and add each repo to the GitHub App installation. Keep very short jobs on GitHub-hosted runners when RunsOn boot time costs more than the job saves. Use on-demand instances (`spot=false`) for long or non-interruptible jobs.

Congratulations! You’re now saving 80% of the cost, your longer CI jobs probably run faster, and you’re one step closer to full self-hosting.
