const PhoneShell = ({ children }) => (
  <div className="mx-auto w-[340px] rounded-[42px] bg-[#1c1c1e] p-[11px] shadow-phone">
    <div className="relative overflow-hidden rounded-[32px] bg-white">
      <div className="relative flex h-12 items-end justify-between px-7 pb-1 text-[12px] font-semibold text-ink">
        <span>9:41</span>
        <span className="absolute left-1/2 top-2.5 h-[22px] w-[96px] -translate-x-1/2 rounded-full bg-black" />
        <span className="text-[11px] font-medium text-zinc-500">5G</span>
      </div>
      {children}
      <div className="mx-auto mb-2 h-1 w-28 rounded-full bg-zinc-200" />
    </div>
  </div>
);

export default PhoneShell;
