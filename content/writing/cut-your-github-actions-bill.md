---
title: How to cut your GitHub Actions compute costs by 80%
date: 2026-12-22
summary: Move your CI runners to your own AWS account with RunsOn, in 11 steps.
---

Can’t work because [GitHub Actions is down](https://mrshu.github.io/github-statuses/)? [You’re not alone](https://www.theregister.com/software/2026/04/29/mitchell-hashimoto-says-github-no-longer-for-serious-work/5227505). While you wait, look at your GHA bill, see how much you’re overpaying, and plan to move your CI runners off GitHub.

Before we dive in:

- This won’t protect you from most outages. GitHub still has to dispatch your jobs, so it only helps when the outage is limited to GitHub’s own runners.
- This is an AWS BYOC guide. For GCP, see [Robert Sahlin’s write-up](https://robertsahlin.substack.com/p/how-we-cut-our-github-actions-bill) of moving to Cloud Run jobs.
- Skip this if your bill is under about $50 a month, if your repos are public (GitHub’s standard runners are free there), or if nobody on your team wants to own an AWS account.

Why BYOC vs a hosted service like Blacksmith? First, there’s cost: compute costs ~4–7× less per minute on x64 Linux, ~2.5× less on ARM. Then, there’s security: your CI secrets are decrypted on the runner, so keeping the runner in your AWS account means they’re never decrypted on another vendor’s machines. The cherry on top is keeping your network and billing setup.

**Per-minute price for x64 Linux**

| vCPU | Blacksmith | RunsOn (AWS spot, us-east-1) | Blacksmith costs |
| ---- | ---------- | ---------------------------- | ---------------- |
| 2    | $0.004     | $0.0010                      | ~4× more         |
| 4    | $0.008     | $0.0017                      | ~5× more         |
| 8    | $0.016     | $0.0023                      | ~7× more         |

Prices are from [Blacksmith](https://www.blacksmith.sh/pricing) and [RunsOn](https://runs-on.com/pricing/), checked in December 2026. Spot prices move.

The downside is typically more work and configuration, which is where [RunsOn](https://runs-on.com/) comes in. It lets you host your runners on AWS as ephemeral EC2 instances, at an ~86% compute discount vs Actions (4 vCPU x64, spot **$0.0017**/min vs github-hosted 4 vCPU $0.0120).

It’s also a safe setup: both the control plane and the runners live in your AWS account. The GitHub App needs admin permission on your repos to register runners, but it has no permission to read your code. According to [RunsOn’s security docs](https://runs-on.com/docs/control-plane/security/), your code, secrets and logs are never sent to them, only a license check and basic usage data for each job, with no repo or workflow names.

**What you’d actually save**

The compute discount isn’t the whole bill. RunsOn’s license starts at $350 a year for commercial use, and its control plane costs about $7 a month even when idle. On 2 vCPU x64 spot runners, that works out to roughly:

| GitHub Actions bill, after included usage | Saving with RunsOn |
| ----------------------------------------- | ------------------ |
| $43/month                                 | break-even         |
| $100/month                                | ~48%               |
| $250/month                                | ~69%               |
| $500/month                                | ~76%               |
| $1,000/month                              | ~80%               |

These are estimates from list prices. They leave out S3, data transfer, boot time, on-demand fallback and your own time.

One risk to plan for: GitHub announced a $0.002/min fee on self-hosted runners, then [postponed it](https://github.com/resources/insights/2026-pricing-changes-for-github-actions) without a new date. If it comes back at that rate, the 2 vCPU compute discount drops from ~83% to ~50%.

Let’s dive in.

1. **Pick a pilot workflow.** Choose one that uses a lot of minutes but is safe to re-run, since AWS can reclaim a Spot instance mid-job. Leave deploys for later.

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
   - `AppBudgetDailyUsd` An alert on the stack’s daily AWS spend, runners included. The default is 10. Set it a little above your expected daily cost.

7. **Register and install the GitHub App.** Register a GitHub App in your GitHub Organization, select the pilot repository, and fix any items under “Needs action” on the RunsOn status page.

8. **Put the runner choice behind a repository variable.** Makes it easy to revert the change. If you add this line to your workflow:

   ```yaml
   runs-on: ${{ vars.CI_RUNNER == 'runs-on' && format('runs-on={0}-build/runner=2cpu-linux-x64/spot=true/extras=s3-cache', github.run_id) || 'ubuntu-latest' }}
   ```

   then you can switch to RunsOn with `gh variable set CI_RUNNER --body runs-on --repo <org>/<repo>`, and revert to GitHub runners by running a command like `gh variable delete CI_RUNNER --repo <org>/<repo>`.

   Replace `build` with a different name for each job. Jobs in the same run with identical labels can [take each other’s runners](https://runs-on.com/docs/runners/labels/). For a matrix job, add the matrix value to the name too. If your job doesn’t run on `ubuntu-latest` today, change the fallback to match.

9. **Point the cache at S3 to make the runners fast.** Add the RunsOn action as a step after checkout:

   ```yaml
   - name: RunsOn cache
     if: ${{ runner.environment == 'self-hosted' }}
     uses: runs-on/action@v2 # pin to a commit SHA
   ```

   It sends `actions/cache` to the S3 cache in your account. The `if` line skips it on GitHub-hosted runners. **Pin the action to a commit SHA**. Merge the change. While the variable is not set, nothing changes.

10. **Measure the pilot for a week, or run a backtest if your volume is small (and you want to move fast).** Set the variable to start. Check that the stack’s cost allocation tag is active in AWS Billing (if the account belongs to an AWS Organization, activate it from the management account). Filter Cost Explorer by that tag, group by service, and add the account’s untagged S3 and data transfer costs. Add the license cost for the same period. Divide by the run count, and compare with the baseline from step 2. If the pilot misses your pass criteria, delete the variable and stop here.

11. **Move all of your other jobs.** Use the same variable in each repo, and add each repo to the GitHub App installation. Keep very short jobs on GitHub-hosted runners when RunsOn boot time costs more than the job saves. Use on-demand instances (`spot=false`) for long or non-interruptible jobs.

Congratulations! Your CI now runs in your own AWS account, you can undo it with one command per repo, and you have your own numbers to show what it saves.
