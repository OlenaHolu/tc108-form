"use client";

import { useMemo, useState } from "react";
import { downloadJson, readJsonFile } from "@/utils/jsonIO";

function toNum(v) {
  const n = Number(String(v ?? "").replace(/[^0-9.-]/g, ""));
  return Number.isFinite(n) ? n : 0;
}
function formatMoneyNumber(n) {
  return Number.isFinite(n)
    ? n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : "";
}

const initialData = {
  // Header (top grid)
  assessmentYear: "2025/26",
  borough: "",
  block: "",
  lot: "",
  groupNumber: "",
  reviewedBy: "",

  // “However” checkboxes
  noticeApportionment: false,
  noticeIncreasedAssessment: false,

  // 1) Property Identification (repite campos: mismo estado => se sincronizan)
  propertyAddress: "",
  condo: "",

  // 2) Applicant
  applicantName: "",
  applicantDescription: "", // "owner" | "tenant_pays_all_taxes" | "other"
  applicantOtherSpecify: "",
  isCondoBoardApplicant: false,
  boardAuthoritySource: "", // "bylaws" | "individual_authorization" | "power_of_attorney"

  // 3) Contact Information / Representative
  contactNameOrFirm: "",
  contactGroup: "",
  contactPhone: "",
  contactEmail: "",
  contactMailingAddress: "",
  hasRepresentative: false,
  representativeType: "", // "attorney" | "other"
  representativeOtherSpecify: "",

  // 4) Valuation Claim (a,b,c donde b=0.06*a)
  marketValueEstimate_a: "",
  assessedValue_c: "",

  // 5) Hearing Request
  hearingPreference: "paper", // "paper" | "in-person" | "phone" | "teams"

  // 6) Property Description
  numKitchens: "",
  numBaths: "",
  numBedrooms: "",
  numOtherRooms: "",
  numStoriesAboveBasement: "",
  yearOfConstruction: "",
  parkingIndoor: "",
  parkingOutdoor: "",
  lastAlterationYear: "",
  lastAlterationDescription: "",
  propertyCategory: "", // "1-family" | "2-family" | "3-family" | "vacant_lot_outside_manhattan" | "class1_condo_unit" | "other"
  otherDescribe: "",
  otherResidentialUnits: "",
  otherCommercialUnits: "",
  basement: "", // "no" | "yes_unfinished" | "yes_finished"

  // 7) Nonresidential Rental Activity (2024)
  nonresidentialRented2024: "", // "yes" | "no"

  // 8) Sale / Construction / Demolition / Refinancing (since Jan 5, 2023)
  purchasedAfter2023_01_05: "",
  sellerName: "",
  closingDate: "",
  closingPrice: "",
  contractToSell: "",
  buyerName: "",
  contractDate: "",
  contractPrice: "",
  offeredForSaleNow: "",
  offeringDetails: "",
  refinancedSince2023_01_05: "",
  refinanceDocsAttached: "",
  hasConstructionOrPlansSince2023_01_05: "",
  constructionWorkDescription: "",
  constructionStartDate: "",
  constructionCompletionDate: "",
  constructionTotalCost: "",

  // 9) Information in Support (comparables)
  comps: [
    { saleDate: "", salesPrice: "", address: "", block: "", lot: "", totalDwellingUnits: "" },
    { saleDate: "", salesPrice: "", address: "", block: "", lot: "", totalDwellingUnits: "" },
    { saleDate: "", salesPrice: "", address: "", block: "", lot: "", totalDwellingUnits: "" },
  ],
  additionalProofAttached: false,

  // 10) Signature & Certification
  signerPrintedName: "",
  signerRole: "", // opciones
  fiduciaryRelationToApplicant: "",
  signerTitle: "",
  poaTc244Attached: false,
  signatureDate: "",
};

export default function Tc108Form() {
  const [data, setData] = useState(initialData);
  const [uploadError, setUploadError] = useState("");

  const sixPercent_b = useMemo(() => toNum(data.marketValueEstimate_a) * 0.06, [data.marketValueEstimate_a]);

  function onChange(e) {
    const { name, type, value, checked } = e.target;
    setData((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }
  function onChangeComp(i, field, value) {
    setData((prev) => {
      const next = [...prev.comps];
      next[i] = { ...next[i], [field]: value };
      return { ...prev, comps: next };
    });
  }

  function download() {
    downloadJson(`tc108-${new Date().toISOString().slice(0, 10)}.json`, { schemaVersion: 1, tc108: data });
  }
  async function upload(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      setUploadError("");
      const raw = await readJsonFile(file);
      const incoming = raw?.tc108 ?? raw ?? {};
      setData((prev) => ({
        ...prev,
        ...incoming,
        comps:
          Array.isArray(incoming?.comps) && incoming.comps.length
            ? incoming.comps.slice(0, 3).map((c, idx) => ({ ...initialData.comps[idx], ...c }))
            : prev.comps,
      }));
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : "Invalid JSON file");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div>
      <div className="flex flex-wrap gap-2 no-print">
        <button type="button" onClick={download} className="border px-3 py-1 rounded text-sm bg-black text-white dark:bg-white dark:text-black">
          Save JSON
        </button>
        <label className="border px-3 py-1 rounded text-sm cursor-pointer">
          Import JSON
          <input type="file" accept="application/json,.json" className="hidden" onChange={upload} />
        </label>
        {uploadError && <span className="text-sm text-red-600 dark:text-red-400">{uploadError}</span>}
      </div>
    
    <div className="mx-auto max-w-5xl p-6 space-y-6 print:max-w-full border-1 border-black">
     
      

     
      <HeaderGrid data={data} onChange={onChange} />

      {/* “However” + checkboxes */}
      <section className="border-2 border-black border-t-0 p-3 space-y-3">
        <p className="text-sm leading-relaxed">
          <span className="font-semibold">However,</span> if you received a Revised Notice of Property Value <span className="underline">increasing</span> your assessed value or a notice of
          apportionment from the Dept. of Finance dated <span className="underline">after</span> February 1, 2025, you have 20 calendar days after the date of the notice to file Form TC108.
          Check the box next to the type of notice you received and attach a copy of the notice:
        </p>
        <div className="flex flex-wrap items-center gap-6">
          <Checkbox name="noticeApportionment" label="Apportionment notice" checked={data.noticeApportionment} onChange={onChange} />
          <Checkbox name="noticeIncreasedAssessment" label="Notice of increased assessment" checked={data.noticeIncreasedAssessment} onChange={onChange} />
        </div>
      </section>

      {/* === PART 1 === */}
      <section className="space-y-3">
        <PartTitle num={1} title="Property Identification" />
        <div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
          <Select
            name="borough"
            label="BOROUGH (Bronx, Brooklyn, Manhattan, Queens or Staten Island)"
            value={data.borough}
            onChange={onChange}
            className="sm:col-span-3"
            options={["", "Bronx", "Brooklyn", "Manhattan", "Queens", "Staten Island"]}
          />
          <Text name="block" label="BLOCK" value={data.block} onChange={onChange} />
          <Text name="lot" label="LOT" value={data.lot} onChange={onChange} />
          <Text name="assessmentYear" label="ASSESSMENT YEAR" value={data.assessmentYear} onChange={onChange} />
          <Text className="sm:col-span-6" name="propertyAddress" label="FULL ADDRESS OF PROPERTY (INCLUDING ZIP CODE)" value={data.propertyAddress} onChange={onChange} />
          <Text name="condo" label="CONDO (if any)" value={data.condo} onChange={onChange} />
        </div>
      </section>

      {/* === PART 2 === */}
      <section className="space-y-3">
        <PartTitle num={2} title="Applicant" />
        <Text name="applicantName" label="a) APPLICANT’S NAME" value={data.applicantName} onChange={onChange} />
        <div className="space-y-2">
          <span className="text-xs font-medium">b) APPLICANT DESCRIPTION (CHECK ONE):</span>
          <div className="flex flex-wrap gap-6">
            {[
              ["owner", "Owner"],
              ["tenant_pays_all_taxes", "Tenant paying all taxes"],
              ["other", "Other (specify)"],
            ].map(([val, label]) => (
              <label key={val} className="inline-flex items-center gap-2 text-sm">
                <input type="radio" name="applicantDescription" value={val} checked={data.applicantDescription === val} onChange={onChange} />
                <span>{label}</span>
              </label>
            ))}
          </div>
          {data.applicantDescription === "other" && (
            <Text name="applicantOtherSpecify" label="Other (specify)" value={data.applicantOtherSpecify} onChange={onChange} />
          )}
        </div>

        <div className="space-y-2">
          <Checkbox
            name="isCondoBoardApplicant"
            label="Condo board of managers designated as agent for condo unit owner to contest assessment (attach list of covered lots)."
            checked={data.isCondoBoardApplicant}
            onChange={onChange}
          />
          {data.isCondoBoardApplicant && (
            <Select
              name="boardAuthoritySource"
              label="Source of Board’s authority (check one)"
              value={data.boardAuthoritySource}
              onChange={onChange}
              options={["", "bylaws", "individual_authorization", "power_of_attorney"]}
            />
          )}
        </div>
      </section>

      {/* === PART 3 === */}
      <section className="space-y-3">
        <PartTitle num={3} title="Contact Information – Supply information for Representative or Applicant, if self-represented." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <Text name="contactNameOrFirm" label="NAME OF INDIVIDUAL OR FIRM TO BE CONTACTED" value={data.contactNameOrFirm} onChange={onChange} />
          <Text name="contactGroup" label="GROUP #, IF ANY" value={data.contactGroup} onChange={onChange} />
          <Text name="contactPhone" label="PHONE NO." value={data.contactPhone} onChange={onChange} />
          <Text name="contactEmail" label="EMAIL ADDRESS" value={data.contactEmail} onChange={onChange} type="email" />
          <Text className="sm:col-span-2" name="contactMailingAddress" label="MAILING ADDRESS" value={data.contactMailingAddress} onChange={onChange} />
        </div>

        <div className="flex flex-wrap items-center gap-6">
          <span className="text-xs">Will an appointed Representative handle this application for the Applicant?</span>
          {["no", "yes"].map((v) => (
            <label key={v} className="inline-flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="hasRepresentative"
                value={v}
                checked={String(data.hasRepresentative) === v}
                onChange={(e) => onChange({ target: { name: "hasRepresentative", type: "checkbox", checked: e.target.value === "yes" } })}
              />
              <span className="capitalize">{v}</span>
            </label>
          ))}
          {data.hasRepresentative && (
            <div className="flex flex-wrap items-center gap-4">
              <span className="text-xs">If “Yes”, check type of Representative:</span>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="radio" name="representativeType" value="attorney" checked={data.representativeType === "attorney"} onChange={onChange} />
                <span>Attorney</span>
              </label>
              <label className="inline-flex items-center gap-2 text-sm">
                <input type="radio" name="representativeType" value="other" checked={data.representativeType === "other"} onChange={onChange} />
                <span>Other (specify)</span>
              </label>
              {data.representativeType === "other" && (
                <Text name="representativeOtherSpecify" label="Other (specify)" value={data.representativeOtherSpecify} onChange={onChange} />
              )}
            </div>
          )}
        </div>
      </section>

      {/* === PART 4 === */}
      <section className="space-y-3">
        <PartTitle num={4} title="Valuation Claim – If you do not fully complete this Part 4, your application will be dismissed." />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Text
            name="marketValueEstimate_a"
            label="a) Applicant's estimate of market value (what the property would sell for):"
            value={data.marketValueEstimate_a}
            onChange={onChange}
            placeholder="$"
          />
          <ReadOnlyCurrency label="b) Multiply line a by 6% (.06)" value={sixPercent_b} />
          <Text name="assessedValue_c" label="c) Assessed Value (from Notice of Property Value)" value={data.assessedValue_c} onChange={onChange} placeholder="$" />
        </div>
        <p className="text-xs">If line c is less than line b, DO NOT FILE TC108.</p>
      </section>

      {/* === PART 5 === */}
      <section className="space-y-2">
        <PartTitle num={5} title="Hearing Request – Check one box only." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {[
            ["paper", "Review on papers submitted WITHOUT an in-person hearing"],
            ["in-person", "In-person hearing in Manhattan"],
            ["phone", "Telephone hearing"],
            ["teams", "Video conference using Microsoft Teams"],
          ].map(([val, label]) => (
            <label key={val} className="inline-flex items-start gap-2 text-sm">
              <input type="radio" name="hearingPreference" value={val} checked={data.hearingPreference === val} onChange={onChange} />
              <span>{label}</span>
            </label>
          ))}
        </div>
      </section>

      {/* === PART 6 === */}
      <section className="space-y-3">
        <PartTitle num={6} title="Property Description as of January 5, 2025 – Complete every item." />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <NumberField name="numKitchens" label="NUMBER OF KITCHENS" value={data.numKitchens} onChange={onChange} />
          <NumberField name="numBaths" label="NUMBER OF BATHS" value={data.numBaths} onChange={onChange} />
          <NumberField name="numBedrooms" label="NUMBER OF BEDROOMS" value={data.numBedrooms} onChange={onChange} />
          <NumberField name="numOtherRooms" label="NUMBER OF OTHER ROOMS" value={data.numOtherRooms} onChange={onChange} />
          <NumberField name="numStoriesAboveBasement" label="NUMBER OF STORIES (ABOVE BASEMENT)" value={data.numStoriesAboveBasement} onChange={onChange} />
          <NumberField name="yearOfConstruction" label="YEAR OF CONSTRUCTION (IF KNOWN)" value={data.yearOfConstruction} onChange={onChange} />
          <Text name="parkingIndoor" label="NUMBER OF PARKING SPACES — Indoor (garage)" value={data.parkingIndoor} onChange={onChange} />
          <Text name="parkingOutdoor" label="NUMBER OF PARKING SPACES — Outdoor" value={data.parkingOutdoor} onChange={onChange} />
          <NumberField name="lastAlterationYear" label="YEAR OF LAST PHYSICAL ALTERATION/ADDITION" value={data.lastAlterationYear} onChange={onChange} />
          <Text className="sm:col-span-3" name="lastAlterationDescription" label="DESCRIPTION OF LAST PHYSICAL ALTERATION OR ADDITION" value={data.lastAlterationDescription} onChange={onChange} />
        </div>

        <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <legend className="text-sm font-medium mb-1">a) The property is:</legend>
          {[
            ["1-family", "1-family house"],
            ["2-family", "2-family house"],
            ["3-family", "3-family house"],
            ["vacant_lot_outside_manhattan", "Vacant lot zoned residential and located outside Manhattan"],
            ["class1_condo_unit", "Class One condominium unit"],
            ["other", "Other (describe)"],
          ].map(([val, label]) => (
            <label key={val} className="inline-flex items-center gap-2 text-sm">
              <input type="radio" name="propertyCategory" value={val} checked={data.propertyCategory === val} onChange={onChange} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>

        {data.propertyCategory === "other" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Text name="otherDescribe" label="Other — describe" value={data.otherDescribe} onChange={onChange} />
            <NumberField name="otherResidentialUnits" label="If OTHER: number of residential units" value={data.otherResidentialUnits} onChange={onChange} />
            <NumberField name="otherCommercialUnits" label="If OTHER: number of commercial units" value={data.otherCommercialUnits} onChange={onChange} />
          </div>
        )}

        <fieldset className="grid grid-cols-1 sm:grid-cols-3 gap-2">
          <legend className="text-sm font-medium mb-1">b) Is there a basement?</legend>
          {[
            ["no", "No"],
            ["yes_unfinished", "Yes, unfinished space only"],
            ["yes_finished", "Yes, finished living space"],
          ].map(([val, label]) => (
            <label key={val} className="inline-flex items-center gap-2 text-sm">
              <input type="radio" name="basement" value={val} checked={data.basement === val} onChange={onChange} />
              <span>{label}</span>
            </label>
          ))}
        </fieldset>
      </section>

      {/* === PART 7 === */}
      <section className="space-y-2">
        <PartTitle num={7} title="Nonresidential Rental Activity – THIS PART MUST BE COMPLETED" />
        <div className="flex gap-6">
          {["no", "yes"].map((v) => (
            <label key={v} className="inline-flex items-center gap-2 text-sm">
              <input type="radio" name="nonresidentialRented2024" value={v} checked={data.nonresidentialRented2024 === v} onChange={onChange} />
              <span className="uppercase">{v}</span>
            </label>
          ))}
        </div>
        <p className="text-xs">NEW: IF YES, YOU MUST FILE TC201 (or TC203 for a condo board of managers).</p>
      </section>

      {/* === PART 8 === */}
      <section className="space-y-3">
        <PartTitle num={8} title="Sale, Construction, Demolition or Refinancing – Complete all items." />
        <FieldYesNo legend="a) Did the current owner buy this property after January 5, 2023?" name="purchasedAfter2023_01_05" value={data.purchasedAfter2023_01_05} onChange={onChange} />
        {data.purchasedAfter2023_01_05 === "yes" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Text name="sellerName" label="Seller’s Name" value={data.sellerName} onChange={onChange} />
            <Text name="closingDate" label="Closing Date" value={data.closingDate} onChange={onChange} placeholder="MM/DD/YYYY" />
            <Text name="closingPrice" label="Price" value={data.closingPrice} onChange={onChange} placeholder="$" />
          </div>
        )}

        <FieldYesNo legend="b) Has the current owner signed a contract to sell?" name="contractToSell" value={data.contractToSell} onChange={onChange} />
        {data.contractToSell === "yes" && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Text name="buyerName" label="Buyer’s Name" value={data.buyerName} onChange={onChange} />
            <Text name="contractDate" label="Contract Date" value={data.contractDate} onChange={onChange} placeholder="MM/DD/YYYY" />
            <Text name="contractPrice" label="Price" value={data.contractPrice} onChange={onChange} placeholder="$" />
          </div>
        )}

        <FieldYesNo legend="c) Is the property being offered for sale now?" name="offeredForSaleNow" value={data.offeredForSaleNow} onChange={onChange} />
        {data.offeredForSaleNow === "yes" && (
          <Text name="offeringDetails" label="If YES, report details of offering, including asking price" value={data.offeringDetails} onChange={onChange} />
        )}

        <FieldYesNo legend="d) Since January 5, 2023 has the property been refinanced?" name="refinancedSince2023_01_05" value={data.refinancedSince2023_01_05} onChange={onChange} />
        {data.refinancedSince2023_01_05 === "yes" && (
          <Select name="refinanceDocsAttached" label="Attach appraisal/documents?" value={data.refinanceDocsAttached} onChange={onChange} options={["", "yes", "no"]} />
        )}

        <FieldYesNo
          legend="e) Since January 5, 2023 has there been any construction, demolition or major alteration work or have plans been filed?"
          name="hasConstructionOrPlansSince2023_01_05"
          value={data.hasConstructionOrPlansSince2023_01_05}
          onChange={onChange}
        />
        {data.hasConstructionOrPlansSince2023_01_05 === "yes" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <Text className="sm:col-span-2" name="constructionWorkDescription" label="(1) What work was done?" value={data.constructionWorkDescription} onChange={onChange} />
            <Text name="constructionStartDate" label="(2) Date the work started" value={data.constructionStartDate} onChange={onChange} placeholder="MM/DD/YYYY" />
            <Text name="constructionCompletionDate" label="Date work was, or will be, completed" value={data.constructionCompletionDate} onChange={onChange} placeholder="MM/DD/YYYY" />
            <Text name="constructionTotalCost" label="(3) Total direct and indirect cost" value={data.constructionTotalCost} onChange={onChange} placeholder="$" />
          </div>
        )}
      </section>

      {/* === PART 9 === */}
      <section className="space-y-3">
        <PartTitle num={9} title="Information in Support" />
        <p className="text-xs">Check here if sales or other proof of market value is provided on attached sheets.</p>
        <Checkbox name="additionalProofAttached" label="Sales/other proof attached" checked={data.additionalProofAttached} onChange={onChange} />

        <div className="grid gap-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="rounded border border-black/10 dark:border-white/10 p-3 grid grid-cols-1 sm:grid-cols-6 gap-3">
              <Text name={`comp${i}_saleDate`} label="Sale Date" value={data.comps[i].saleDate} onChange={(e) => onChangeComp(i, "saleDate", e.target.value)} />
              <Text name={`comp${i}_salesPrice`} label="Sales Price" value={data.comps[i].salesPrice} onChange={(e) => onChangeComp(i, "salesPrice", e.target.value)} />
              <Text name={`comp${i}_address`} label="Address" value={data.comps[i].address} onChange={(e) => onChangeComp(i, "address", e.target.value)} className="sm:col-span-2" />
              <Text name={`comp${i}_block`} label="Block" value={data.comps[i].block} onChange={(e) => onChangeComp(i, "block", e.target.value)} />
              <Text name={`comp${i}_lot`} label="Lot" value={data.comps[i].lot} onChange={(e) => onChangeComp(i, "lot", e.target.value)} />
              <NumberField
                name={`comp${i}_totalDwellingUnits`}
                label="Total dwelling units"
                value={data.comps[i].totalDwellingUnits}
                onChange={(e) => onChangeComp(i, "totalDwellingUnits", e.target.value)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* === PART 10 === */}
      <section className="space-y-3">
        <PartTitle num={10} title="Signature and Certification" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <Text name="signerPrintedName" label="a) Print clearly name of person signing" value={data.signerPrintedName} onChange={onChange} />
          <Select
            name="signerRole"
            label="b) The person signing is (check one box only)"
            value={data.signerRole}
            onChange={onChange}
            options={[
              "",
              "applicant",
              "fiduciary",
              "officer_corp",
              "officer_condo_board",
              "general_partner",
              "llc_member_manager_or_officer",
              "agent_employee_manager_or_other",
            ]}
          />
          <Text name="signatureDate" label="Date" value={data.signatureDate} onChange={onChange} placeholder="MM/DD/YYYY" />
        </div>

        {data.signerRole === "fiduciary" && (
          <Text name="fiduciaryRelationToApplicant" label="Fiduciary – specify relation to Applicant" value={data.fiduciaryRelationToApplicant} onChange={onChange} />
        )}
        {["officer_corp", "officer_condo_board", "llc_member_manager_or_officer", "agent_employee_manager_or_other"].includes(data.signerRole) && (
          <Text name="signerTitle" label="Title" value={data.signerTitle} onChange={onChange} />
        )}
        {data.signerRole === "agent_employee_manager_or_other" && (
          <Checkbox name="poaTc244Attached" label="Power of Attorney (TC244) attached" checked={data.poaTc244Attached} onChange={onChange} />
        )}

        <p className="text-[11px] leading-snug text-black/80 dark:text-white/80">
          CERTIFICATION I have read this entire application before signing below, including all relevant instructions, whether on this form or on another. I am personally responsible for
          the accuracy of the information provided on this application and on all attachments, and I certify that all such information is true and correct to the best of my knowledge and
          belief. I also understand that such information is subject to verification, is being relied upon by the City of New York and that the making of any willfully false statement of
          material fact on this application or any attachments will subject me to the provisions of the penal law relevant to the making and filing of false statements.
        </p>
      </section>
    </div>
    </div>
  );
}


function HeaderGrid({ data, onChange }) {
  return (
    <section className="border-1 border-black">
    
      <div className="grid grid-cols-6 divide-x-2 divide-black">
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

      <div className="border-t-1 border-black" />

      {/* bloque central: sello / textos / caja TC108 */}
      <div className="grid grid-cols-12">
        {/* sello */}
        <div className="col-span-3 md:col-span-2 flex items-center justify-center border-r-1 border-black p-3">
          <img
            src="/nyc-seal.png"
            alt="NYC Seal"
            className="max-h-28 object-contain"
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        {/* títulos */}
        <div className="col-span-7 md:col-span-8 border-r-1 border-black p-3 text-center">
          <h2 className="font-bold text-base md:text-lg leading-tight">TAX COMMISSION OF THE CITY OF NEW YORK</h2>
          <p className="text-[12px] md:text-[13px]">1 Centre Street, Room 2400, New York, NY 10007</p>

          <h3 className="mt-3 font-extrabold text-[16px] md:text-xl leading-snug uppercase">
            Application for Correction of Assessed Value for One,<br />
            Two or Three-Family House or other Class One Property <u>Only</u>
          </h3>

          <p className="mt-3 font-extrabold text-[12px] md:text-[13px] leading-snug">
            YOUR COMPLETED FORM TC108 <u>MUST BE RECEIVED</u> BY THE NYC TAX COMMISSION AT 1 CENTRE ST., RM. 2400, NEW YORK, NY 10007 BY 5:00 P.M. MARCH 17, 2025.
            <span className="font-normal"> See Instructions “Filing TC108”.</span>
          </p>
        </div>

        {/* caja TC108 */}
        <div className="col-span-2 md:col-span-2 p-3 flex items-center justify-center">
          <div className="border-[10px] border-gray-500 p-1">
            <div className="border-2 border-gray-500 px-5 py-8 text-center font-bold leading-tight">
              <div>TC108</div>
              <div className="mt-1">{data.assessmentYear || "2025/26"}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="border-t-2 border-black" />
    </section>
  );
}
function HeaderTopCell({ label, children }) {
  return (
    <div className="p-2">
      <div className="text-[12px] font-semibold uppercase tracking-wide">{label}</div>
      {children}
    </div>
  );
}
function HeaderLine({ children }) {
  return <div className="mt-1 border-b-2 border-black h-6 flex items-end">{children}</div>;
}

/* ========== UI primitives (reutilizadas) ========== */
function PartTitle({ num, title }) {
  return (
    <h2 className="text-base font-semibold uppercase">
      {num}. {title}
    </h2>
  );
}
function baseInputClasses(extra) {
  return `w-full px-3 py-2 rounded border border-black/20 dark:border-white/20 bg-transparent text-sm ${extra || ""}`;
}
function Label({ htmlFor, children }) {
  return (
    <label htmlFor={htmlFor} className="block text-[11px] font-medium mb-1 uppercase tracking-wide">
      {children}
    </label>
  );
}
function Text({ name, label, value, onChange, className, type = "text", placeholder }) {
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}</Label>
      <input id={name} name={name} type={type} value={value} onChange={onChange} placeholder={placeholder} className={baseInputClasses()} />
    </div>
  );
}
function NumberField({ name, label, value, onChange, className }) {
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}</Label>
      <input id={name} name={name} type="number" value={value} onChange={onChange} className={baseInputClasses()} />
    </div>
  );
}
function Checkbox({ name, label, checked, onChange, className }) {
  return (
    <label className={`inline-flex items-center gap-2 ${className || ""}`}>
      <input type="checkbox" name={name} checked={checked} onChange={onChange} />
      <span className="text-sm">{label}</span>
    </label>
  );
}
function Select({ name, label, value, onChange, options, className }) {
  return (
    <div className={className}>
      <Label htmlFor={name}>{label}</Label>
      <select id={name} name={name} value={value} onChange={onChange} className={baseInputClasses()}>
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt || "Select"}
          </option>
        ))}
      </select>
    </div>
  );
}
function ReadOnlyCurrency({ label, value, className }) {
  return (
    <div className={className}>
      <span className="block text-[11px] font-medium mb-1 uppercase tracking-wide">{label}</span>
      <div className={baseInputClasses("text-right")}>{formatMoneyNumber(value)}</div>
    </div>
  );
}
function FieldYesNo({ legend, name, value, onChange }) {
  return (
    <fieldset className="space-y-2">
      <legend className="text-sm font-medium">{legend}</legend>
      <div className="flex items-center gap-6">
        {["no", "yes"].map((v) => (
          <label key={v} className="inline-flex items-center gap-2 text-sm">
            <input type="radio" name={name} value={v} checked={value === v} onChange={onChange} />
            <span className="uppercase">{v}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
