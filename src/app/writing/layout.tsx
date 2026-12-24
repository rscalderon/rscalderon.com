export default function WritingLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <main className="mx-auto max-w-[686px] px-6 pb-[120px] pt-[72px] leading-[normal] max-[480px]:px-5 max-[480px]:pb-[88px] max-[480px]:pt-11">
      {children}
    </main>
  );
}
