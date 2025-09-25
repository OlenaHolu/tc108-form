"use client";

export default function HeaderGrid({ data, onChange }) {
    return (
        <section>
            <div className="grid grid-cols-7">
                <HeaderTopCell label="YEAR">
                    <HeaderLine>
                        <input
                            name="assessmentYear"
                            value={data.assessmentYear}
                            onChange={onChange}
                            className="w-full bg-transparent text-[13px] font-semibold text-black outline-none"
                            placeholder="2025/26"
                        />
                    </HeaderLine>
                </HeaderTopCell>

                <HeaderTopCell label="BOROUGH">
                    <HeaderLine>
                        <input name="borough" value={data.borough} onChange={onChange} className="w-full bg-transparent text-[13px] outline-none" />
                    </HeaderLine>
                </HeaderTopCell>

                <HeaderTopCell label="BLOCK">
                    <HeaderLine>
                        <input name="block" value={data.block} onChange={onChange} className="w-full bg-transparent text-[13px] outline-none" />
                    </HeaderLine>
                </HeaderTopCell>

                <HeaderTopCell label="LOT">
                    <HeaderLine>
                        <input name="lot" value={data.lot} onChange={onChange} className="w-full bg-transparent text-[13px] outline-none" />
                    </HeaderLine>
                </HeaderTopCell>

                <HeaderTopCell label="GROUP #">
                    <HeaderLine>
                        <input name="groupNumber" value={data.groupNumber} onChange={onChange} className="w-full bg-transparent text-[13px] outline-none" />
                    </HeaderLine>
                </HeaderTopCell>

                <HeaderTopCell label="REVIEWED BY">
                    <HeaderLine>
                        <input name="reviewedBy" value={data.reviewedBy} onChange={onChange} className="w-full bg-transparent text-[13px] outline-none" />
                    </HeaderLine>
                </HeaderTopCell>
            </div>

            <div className="w-full grid grid-cols-12 border-t-1 border-black">
                <div className="col-span-2 flex items-start justify-start p-1">
                    <img
                        src="/nyc-seal.png"
                        alt="NYC Seal"
                        className="max-h-28 object-contain"
                        onError={(e) => {
                            e.currentTarget.style.display = "none";
                        }}
                    />
                </div>

                <div className="col-span-7 md:col-span-8 p-3 text-center">
                    <h2 className="font-extrabold text-[20px] leading-tight">
                        TAX COMMISSION OF THE CITY OF NEW YORK<br />
                        1 Centre Street, Room 2400, New York, NY    10007
                    </h2>

                    <h3 className="mt-3 font-extrabold text-[20px] leading-none uppercase text-center">
                        Application for Correction of Assessed Value for One,<br />
                        <span className="inline-block whitespace-nowrap">
                            Two or Three-Family House or other Class One Property <u>Only</u>
                        </span>
                    </h3>

                </div>

                <div className="col-span-2 p-2 flex items-start justify-end">
                    <div className="border-[10px] border-gray-500">
                        <div className="px-5 py-3 text-center font-bold leading-none">
                            <div className="text-[20px]">TC108</div>
                            <div className="mt-1">{data.assessmentYear || "2025/26"}</div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="col-span-7 md:col-span-8 text-left pr-3 pl-3">
                <p className="mt-3 font-extrabold text-[17px] leading-none">
                    YOUR COMPLETED FORM TC108 <u>MUST BE RECEIVED</u> BY THE NYC TAX COMMISSION AT 1 CENTRE ST., RM. 2400, NEW<br />
                    YORK, NY 10007 BY 5:00 P.M. MARCH 17, 2025. See Instructions “Filing TC108”.
                </p>
            </div>

            <div className="border-t-2 border-black" />
        </section>
    );
}

function HeaderTopCell({ label, children }) {
    return (
        <div className="pl-2">
            <div className="text-[12px] uppercase tracking-wide">{label}</div>
            {children}
        </div>
    );
}
function HeaderLine({ children }) {
    return <div className="mb-0.25 border-b-2 border-black">{children}</div>;
}


