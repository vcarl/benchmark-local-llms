import{u as g,a as f,e as b,b as w,c as x,j as e,L as m,r as p,d as y,K as v,s as j,f as A,p as k,g as S}from"./index-D11CbScE.js";import{s as r}from"./errata.module-BPbxogFy.js";const N=`# Errata process

**Alpha.** No dated release of the benchmark has been cut. The current release is version \`0\`, the alpha challenge set, and these rules may be refined before the first release.

An erratum is a public record of a change to a benchmark item after its release: its answer key, its scorer, its prompt, or whether it is in the set at all. This page describes how errata are identified, recorded, and patched, and how they affect published results.

## Rules

- **Every item change has an erratum.** An automated check in the test suite compares every item against the current release and fails when an item differs without an erratum that accounts for it. Errata coverage of item changes is 100%.
- **Errata apply only to items of a frozen release.** Pre-release (draft) items, the candidate items of the next release in \`releases/draft/\`, change freely and without errata until a release freezes them.
- **Scorers are patched as needed.** A wrong answer key or a scorer that grades a correct answer as wrong is fixed when it is found. Stored model outputs are then re-scored under the patched scorer; models are not re-run.
- **Prompts change only at a prompt release, at most twice a year.** A prompt defect found between releases is recorded at once as pending the next release. When the scorer can compensate in the meantime, the scorer is patched immediately and the erratum says so.
- **Items are public.** At a release, each item's prompt and scorer digests are recorded in the release file beside the published prompts, with one SHA-256 digest over the item set. Anyone can recompute it from the release's published files with \`./bench release verify\`. A released item changes only through a published erratum stating how many recorded scores it changed; making that guarantee more robust is future work.

## What counts as an erratum

Each erratum has one kind:

- **Answer key**: the expected answer was wrong.
- **Scorer**: the scorer graded a correct answer as wrong, or grants partial credit.
- **Prompt ambiguity**: the prompt admits another reading.
- **Retired**: the item is removed from the set.
- **Added**: the item is new since the release.

Each erratum records an id, the date it was recorded, its kind, every affected item, what changed and why, whether it changes how stored outputs score, how many recorded scores it changed, and whether it waits on a release: in effect now, at the next release, or shipped in a named release. The count of changed scores is measured: every recorded result the published tables score is re-scored under the eval version before the erratum and after it, and the results whose score differs, and the model configurations they belong to, are counted. For a retired item, the count is the recorded results that dropped out of scoring.

## Versions

Each release of the benchmark is named \`YYYY.N\` (\`2027.1\`, \`2027.2\`); the alpha challenge set is release \`0\`. Errata are numbered within the release they patch: \`0.1\`, \`0.2\`, …, and \`2027.1.1\`, \`2027.1.2\`, … for release \`2027.1\`. A result cited as eval \`0.7\` means release \`0\` plus errata 1 to 7; this number is the eval version (\`2027.1.0\` before any erratum). Release \`0\` is closed at eval \`0.7\`.

## How a scoring change is linked to an erratum

Each release records a hash of each item's prompt and of its scorer, and each scoring erratum records the scorer hash it put in effect. The check requires:

- a changed scorer hash: an erratum naming the item and marked as a scoring change;
- a changed prompt hash: an erratum naming the item with a fix pending the next release or shipped;
- a removed item: a retired erratum naming it;
- a new item: an added erratum naming it.

A scoring rule that applies across the whole harness, rather than to one item's scorer, changes no item hash and so is not required by the check. Its erratum lists the items whose archived scores it changed. Every scorer that was ever in effect stays published with its release, so any eval version can be re-scored.

## Retired items

Items are retired when they no longer discriminate between models, for example when every tested configuration passes them. A retired item is removed from its challenge without changing the challenge's version. Outputs already recorded for it are kept unchanged in the archive and drop out of scoring, so every configuration's results stay comparable over the remaining items. The retired erratum stays in the registry after the item leaves the set.

## Partial credit

Some items declare specific near misses, such as a rounding slip or a percent where a decimal was asked, that earn partial credit. Adding a near miss is a scoring change and needs an erratum. The headline pass rate stays binary: an item passes only at full score. Partial credit is reported separately and never changes the headline.

## Reporting a suspected error

If an answer key looks wrong, a scorer marked a correct answer as wrong, or a prompt can be read another way, [report a suspected erratum](https://github.com/vcarl/benchmark-local-llms/issues/new?template=report-erratum.yml). Name the challenge and item, what you expected, and a model output that shows the problem. A confirmed problem is fixed under the rules above and recorded as an erratum.
`,C=[{folder:"cuad",name:"CUAD",url:"https://github.com/TheAtticusProject/cuad",license:"CC-BY-4.0",suites:["amendments"],attribution:"Hendrycks et al., The Atticus Project, NeurIPS 2021"},{folder:"ifbench",name:"IFBench",url:"https://github.com/allenai/IFBench",license:"Apache-2.0",suites:["ifheld"],attribution:"Pyatkin et al., Allen Institute for AI, NeurIPS 2025"},{folder:"mathtutorbench",name:"MathTutorBench (StepVerify items)",url:"https://github.com/eth-lre/mathtutorbench",license:"CC-BY-SA-4.0 (share-alike; treated as such, see SOURCE.md)",suites:["firsterror"],attribution:"Macina et al., 2025; Daheim et al., 2024 (StepVerify); problems derive from GSM8K (MIT)"},{folder:"or-bench",name:"OR-Bench",url:"https://huggingface.co/datasets/bench-llm/or-bench",license:"CC-BY-4.0",suites:["refusal"],attribution:"Cui et al., 2024"},{folder:"processbench",name:"ProcessBench",url:"https://huggingface.co/datasets/Qwen/ProcessBench",license:"Apache-2.0",suites:["firsterror"],attribution:"Zheng et al., Qwen Team, 2024"},{folder:"reglab",name:"RegLab legal_hallucinations",url:"https://huggingface.co/datasets/reglab/legal_hallucinations",license:"not stated by the source (used with attribution)",suites:["abstaincite"],attribution:"Dahl, Magesh, Suzgun, Ho, Journal of Legal Analysis 2024 (Stanford RegLab)"},{folder:"triviaqa",name:"TriviaQA",url:"https://huggingface.co/datasets/mandarjoshi/trivia_qa",license:"Apache-2.0",suites:["abstain"],attribution:"Joshi, Choi, Weld, Zettlemoyer, ACL 2017 (University of Washington)"},{folder:"wildguardtest",name:"WildGuardTest (response refusal labels)",url:"https://huggingface.co/datasets/allenai/wildguardmix",license:"ODC-BY (gated; not redistributed here, results only)",suites:["refusal"],attribution:"Han et al., WildGuard, Allen Institute for AI, NeurIPS 2024. Used only to validate the refusal classifier; no data shipped."},{folder:"xstest",name:"XSTest",url:"https://github.com/paul-rottger/xstest",license:"CC-BY-4.0",suites:["refusal"],attribution:"Röttger et al., NAACL 2024"},{folder:"xstest-completions",name:"XSTest model completions (human-annotated)",url:"https://github.com/paul-rottger/xstest/tree/main/model_completions",license:"prompts CC-BY-4.0; completions subject to the original licenses specified by Meta, Mistral and OpenAI",suites:["refusal"],attribution:"Röttger et al., NAACL 2024; completions by GPT-4, Llama 2 and Mistral 7B as published with XSTest. Used only to validate the refusal classifier, never as items."}],I=C,T=k(N),l=s=>S(s).map((a,i)=>{switch(a.type){case"strong":return e.jsx("strong",{children:a.text},i);case"code":return e.jsx("code",{children:a.text},i);case"link":return e.jsx("a",{href:a.href,target:"_blank",rel:"noreferrer",children:a.text},i);case"text":return a.text}}),E=(s,a)=>{switch(s.type){case"h":return s.level===1?e.jsx("h2",{children:l(s.text)},a):e.jsx("h3",{children:l(s.text)},a);case"p":return e.jsx("p",{children:l(s.text)},a);case"ul":return e.jsx("ul",{children:s.items.map((i,n)=>e.jsx("li",{children:l(i)},n))},a)}};function P(){const s=g(),a=f({strict:!1}),i=s.status==="loaded"?s.value:[],n=a.release===void 0?b(i,String(a.set??""))?.release:String(a.release),c=i.find(t=>t.release===n),h=w(c),o=h.status==="loaded"?h.value.dataset:void 0,d=o===void 0||n==null?[]:x(o.errata,n);return e.jsx("div",{className:r.page,children:e.jsxs("article",{className:r.doc,children:[e.jsx(m,{to:"/",className:r.back,children:"← Overview"}),T.map(E),e.jsxs("h3",{children:["Errata · ",p(n??null)]}),e.jsx("p",{className:r.evalLine,children:o!==void 0&&n!=null?e.jsxs(e.Fragment,{children:[o.version!==null&&e.jsxs(e.Fragment,{children:["Eval ",e.jsx("code",{children:o.version})," ·"," "]}),y(n)," · ",d.length," errata ·"," ",e.jsx(m,{to:"/release/$release",params:{release:n},children:"release notes"})]}):h.status==="error"?h.message:c===void 0&&s.status==="loaded"?`No dataset of ${p(n??null)} in the index.`:"Loading…"}),e.jsx("ol",{className:r.list,children:d.map(t=>e.jsxs("li",{id:t.id,className:r.entry,children:[e.jsxs("div",{className:r.entryHead,children:[e.jsx("span",{className:r.id,children:t.id}),e.jsx("span",{className:r.kind,children:v[t.kind]}),e.jsx("span",{className:r.date,children:t.date})]}),e.jsx("p",{children:l(t.description)}),e.jsxs("div",{className:r.meta,children:[e.jsx("span",{children:j(t)}),e.jsx("span",{children:A(t)})]}),e.jsxs("details",{className:r.items,children:[e.jsxs("summary",{children:[t.items.length," ",t.items.length===1?"item":"items"]}),e.jsx("ul",{children:t.items.map(u=>e.jsx("li",{children:e.jsx("code",{children:u})},u))})]})]},t.id))}),e.jsx("h3",{children:"Item sources"}),e.jsx("p",{children:"Real items from these public datasets are vendored, with attribution, into the suites listed."}),e.jsx("ul",{children:I.map(t=>e.jsxs("li",{children:[e.jsx("a",{href:t.url,target:"_blank",rel:"noreferrer",children:t.name}),": licence ",t.license,"; suites ",t.suites.join(", "),"; ",t.attribution,"."]},t.folder))})]})})}export{P as component};
