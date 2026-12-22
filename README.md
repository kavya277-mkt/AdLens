# AdLens

Built by Kavya Pandey-Tiwari

## Start locally

Open index.html in a modern browser. Keep the folder together. No build, login, credentials or external assets are required. If Chrome blocks direct access to Documents, open Terminal in this folder and run `node serve.cjs` using an existing Node installation. On Kavya's Mac the existing Node executable is also available as `/Applications/ChatGPT.app/Contents/Resources/node`. Open the printed 127.0.0.1 URL. Stop with Control-C. Only this app's four static assets are served. The server has no upload or storage endpoint.

Start with synthetic demo data. Choose Settings before Import CSV. A successful import replaces the current dataset. Reload or Reset demo clears tab state including settings, imported records, edits and scenarios. The app uses no database, local storage, analytics or sync. The browser reads selected files in memory. Keep source CSVs, settings and reports outside the project and source control. Browser downloads remain on your device after reset. Use a trusted browser and avoid extensions that can read page content.

## Transfer workflow settings to another device

1. Open Settings, edit the fields and select Apply settings. Calculations update immediately. Header and stage mappings take effect on the next CSV load.
2. Reopen Settings and choose Export settings JSON. Only the visible configuration fields plus product and schema version are saved. Review company-specific labels before sharing. Never put customer details in these fields.
3. Move the clean application folder and its settings JSON separately through an approved transfer method. On the destination device open the same app and use Settings → Import settings JSON. The file applies immediately after validation. Review Settings, then load your CSV locally on that device. No other files are needed to transfer preferences.
4. Use one file per app. The importer checks product, version 1, allowed fields, types, ranges and label conflicts. Maximum 16 KB. It rejects incompatible files. Choose the currency before loading data. Changing currency with imported data requires resetting first. Labels do not convert money.

Settings exclude records, filenames, report values, active views, filters, selected comparisons, budget transfers and individual journey edits. The file is plain text. Nothing transfers automatically.

## CSV conventions

Up to 5 MB per file. Use UTF-8 or BOM-marked UTF-16LE with comma, tab or semicolon separators. Quote embedded separators or newlines and double internal quotes. Use unique English headers. Matching ignores case, punctuation and spaces using ASCII letters and digits. Configured names take priority over built-in aliases. Use distinct names and check the totals after mapping.

Use nonnegative values up to 10¹², whole counts, decimal points and one currency. Use plain amounts. Quoted thousands separators and a leading dollar sign are accepted on money fields. Missing required values, malformed rows or invalid numbers reject the batch. Fix the indicated field or record and reload the complete file. Record numbers count nonblank data rows after the header. Extra columns are ignored. No spreadsheet files, automated connectors or currency conversion. Large numbers of distinct groups may slow rendering.

## Verification

Tested with synthetic files in headless Chrome at 1440 × 950 and 375 × 950. Checks covered navigation, page width, budget controls, invalid imports, settings export, reload and reimport, and rejection of wrong app, version, invalid range and extra fields. For a quick regression check, change a setting, export it, reload and import it again. Check the restored value and verify the JSON contains no record data. Other browsers, physical devices and assistive technologies were not independently certified.

## Import LinkedIn ads and CRM

Export a daily breakdown. Use one additive level of detail without subtotals. Do not stack demographic cuts of the same spend. Example synthetic ads CSV follows.

```csv
Start Date (in UTC),Campaign Name,Total Spent (USD),Impressions,Clicks,Leads,Creative Name,Industry,Seniority,Job Function,Company
2026-04-01,Demo A,1000,2000,50,5,Guide,Software,Director,IT,Example
2026-04-01,Demo B,250,1000,20,2,Video,Services,VP,Sales,Sample
```

Required fields are date, campaign name, spend, impressions, clicks and leads. Date accepts YYYY-MM-DD or M/D/YYYY. Other supported headers include Date, Day, Start Date, Date (UTC), Campaign, Total Spent, Spend, Cost, Spend (USD) and Lead Form Leads. Currency suffixes follow Settings. If present, Currency, Currency Code or Account Currency must match. A populated End Date or End Date (in UTC) must equal the daily date. Standard report preambles may precede the header. Remove summary footers and metadata that looks like a header. Creative Name, Creative, Ad Name or Creative ID and the four audience dimensions are optional. Missing dimensions appear as Unspecified. Some exports omit these fields or use different names. Prepare a compatible daily file if needed. Choose the correct leads metric. Never substitute clicks for missing leads.

Optional CRM CSV follows. Load alongside ads. Use one unique ID per qualified opportunity. Date means qualification date. Campaign names are trimmed and matched exactly, case sensitive, across the ads file. Renamed campaigns can be missed and reused names can combine unrelated campaigns. Unmatched opportunities are excluded and counted. Use a shared identifier in both campaign columns if names collide.

```csv
Opportunity ID,Date,Campaign Name,Amount,Stage
1,2026-04-02,Demo A,5000,Closed Won
2,2026-04-01,Demo A,2000,Open
```

Set the period ending April 2, 2026 to include both days. Expect 1,250 spend, 7 leads, 7,000 pipeline, 5,000 revenue and 4× ROAS with defaults. Without CRM, CRM metrics show a dash. With CRM, zero may mean missing coverage. Adjust stage lists in Settings using comma-separated labels such as Signed for won. Match is case insensitive. Lost, open and won must be disjoint. Pipeline defaults to all qualified amounts including lost. Choose Open and won or Open only for a different definition. This changes pipeline, not the number of qualified opportunities. Revenue always sums won amounts by qualification date, not cash receipt date.

## Read and act

Compare the last 7 or 30 days against the preceding equal period, or choose Calendar month for the selected month against the previous calendar month. Missing ad days or zero baselines suppress percentage changes. CRM completeness cannot be inferred. Explore daily values, change chart metrics, sort campaigns or inspect matched deals under Revenue. Export report downloads an aggregate text summary without campaign names, IDs or individual deals.

CTR divides clicks by impressions. CPL divides spend by leads. ROAS divides revenue by spend. Undefined ratios show a dash. Creative ranking uses CPL. The fatigue flag compares CTR across the two halves of the period using a relative decline threshold, initially 20%. Adjust it and the minimum spend alert in Settings. Alerts identify positive spend with zero matched opportunities, or zero leads without CRM. Budget transfers hold total spend constant and extrapolate historical returns. Check tracking, sample size, company fit, margins and sales lag before acting. Associations and simulations do not establish causality.

Synthetic checks included quoted names, UTF-16LE tab-separated report data, preamble and currency headers, invalid dates, duplicate opportunities, blank and negative values, CTR, CPL, matched ROAS, custom stage and spend mappings, pipeline filtering and report exclusion of the test campaign name.
