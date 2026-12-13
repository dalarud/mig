// English guides. Same structure as sv.mjs; "sv" points to the Swedish version.
// Build with: node scripts/bygg-guider.mjs

export const granskad = '2026-12-13';

export const guider = [
  {
    slug: 'refused-by-migrationsverket',
    sv: 'avslag-migrationsverket',
    title: 'Refused by Migrationsverket – what to do next',
    kort: 'Refused?',
    desc: 'Had a residence permit or citizenship application refused by the Swedish Migration Agency? How to read the decision, count the deadline and choose between appealing and applying again. From a former decision-maker.',
    lead: 'A refusal feels final, but it rarely is. The decision tells you what the agency thought was missing, and that is exactly what you can answer. Here is what to do in the first days.',
    body: `
<h2>1. Find out when the deadline expires</h2>
<p>An appeal must normally <b>reach the agency within three weeks</b> of the day you were notified of the decision. What counts is when you received it, not the date printed on it. If the decision was sent by post using so-called simplified service (förenklad delgivning), you are considered notified two weeks after it was sent. If the last day falls on a weekend or public holiday, it is enough that the appeal arrives on the next working day.</p>
<p>Always check the appeal instructions at the end of your decision. They state the deadline that applies to you. The Swedish <a href="/verktyg/frist/">deadline calculator</a> works it out for you.</p>

<h2>2. Read the reasons, not just the conclusion</h2>
<p>A decision mixes facts, assessments and statements about what is missing. Facts, such as the date you applied, are rarely what decides the case. It is the assessments, for example that something "has not been made probable", that an appeal must challenge.</p>
<ul>
<li><b>What the agency says is missing.</b> If something is "not proven" or "not probable", you know what needs to be shown.</li>
<li><b>Whether you were given a chance to respond.</b> If the refusal relies on information you never had the chance to comment on, that can be a reason to appeal in itself.</li>
<li><b>Whether children are affected.</b> The best interests of the child must be considered, and that should be visible in the decision.</li>
</ul>

<h2>3. Request the case file</h2>
<p>As a party you have the right to see the documents in your case, such as the record of an interview. They often show how the case officer reasoned. Request them straight away so you have them before the deadline.</p>

<h2>4. Appeal or apply again?</h2>
<p>If the refusal is based on an <b>assessment</b> you believe is wrong, for example about your credibility or your relationship, an appeal is usually the right route. If a <b>specific document</b> was missing, a new application can sometimes be quicker, but a new application has its own requirements, for example about where it may be submitted. Think it through before you let the deadline pass.</p>

<h2>5. How an appeal works</h2>
<ol>
<li>You send the appeal to <b>Migrationsverket</b>, not to the court.</li>
<li>Migrationsverket first considers whether to change the decision. If it does not, the case goes to a <b>migration court</b>.</li>
<li>The court examines the case again, usually in writing. You can ask for an oral hearing, for example when your credibility is decisive.</li>
<li>The court's judgment can be appealed to the Migration Court of Appeal, but leave to appeal is required and few cases are taken up.</li>
</ol>
<p>If you cannot finish in time, send a short appeal before the deadline and say that you will submit reasons and evidence later. See <a href="/en/guides/how-to-write-an-appeal/">How to write an appeal</a>.</p>

<h2>When you are entitled to more help</h2>
<p>If the decision concerns asylum or includes an expulsion order, you are often entitled to a public counsel paid by the state. Ask for one. I can give guidance alongside, but I never replace a public counsel.</p>`,
    kallor: [['Migrationsverket: Appealing a decision', 'https://www.migrationsverket.se/ordforklaringar/overklaga-ett-beslut.html']],
    relaterat: ['how-to-write-an-appeal', 'relationship-not-genuine', 'long-processing-time'],
  },
  {
    slug: 'how-to-write-an-appeal',
    sv: 'skriva-overklagande',
    title: 'How to write an appeal against a Swedish migration decision',
    kort: 'Writing an appeal',
    desc: 'How to appeal a decision from the Swedish Migration Agency: what the appeal must contain, how to answer the reasons and which evidence carries the most weight.',
    lead: 'A good appeal is not long. It answers the reasons in the decision one by one and shows, with evidence, why the assessment was wrong. Here is how to build it.',
    body: `
<h2>What it must always include</h2>
<ul>
<li>Your name, date of birth and address.</li>
<li>Which decision you are appealing: its date and case number.</li>
<li>The change you want, for example to be granted a residence permit.</li>
<li>Why the decision is wrong, and the evidence you rely on.</li>
<li>Your signature, or your representative's.</li>
</ul>
<p>Send the appeal to Migrationsverket within the deadline. It must have <b>arrived</b> by the last day. Posting it is not enough.</p>
<p>Write in Swedish if you can. The court works in Swedish, and a translation makes it easier for your arguments to be read the way you intend.</p>

<h2>A simple structure</h2>
<ol>
<li><b>Request.</b> One sentence: that the court overturns the decision and grants you a residence permit.</li>
<li><b>Background.</b> A few lines about the case. Do not repeat the whole story.</li>
<li><b>Reasons.</b> Take the reasons in the decision one at a time. Quote what Migrationsverket wrote and explain why it is wrong.</li>
<li><b>Evidence.</b> Number the attachments and say what each one is meant to show.</li>
<li><b>Oral hearing.</b> Ask for one if your credibility is decisive and you need to explain yourself.</li>
</ol>

<h2>Focus on the assessments</h2>
<p>The court examines the case anew. What decides it is rarely undisputed facts, but assessments such as "does not appear credible" or "has not been proven". Those are what you must answer, with explanations and evidence.</p>
<ul>
<li><b>Contradictory statements?</b> Explain each one specifically. Interpreting errors, different ways of counting dates or an unclear question are common explanations.</li>
<li><b>Wrong standard of proof?</b> "Proven" and "probable" are different levels. If the agency demanded more than the law does, that can be a reason in itself.</li>
<li><b>Children not mentioned?</b> If children are affected, their best interests must be considered. If that is missing from the decision, say so.</li>
</ul>

<h2>Evidence that carries weight</h2>
<p>A few clear pieces of evidence are better than many weak ones. Documents created over time, such as messages, receipts and statements from independent people, carry more weight than letters written after the refusal. Translate important documents that are not in Swedish or English.</p>

<h2>Not ready in time?</h2>
<p>Send a short appeal before the deadline: which decision it concerns, that you are appealing and that you will submit reasons and evidence later. Then complete it as soon as you can.</p>`,
    kallor: [['Migrationsverket: Appealing a decision', 'https://www.migrationsverket.se/ordforklaringar/overklaga-ett-beslut.html']],
    relaterat: ['refused-by-migrationsverket', 'relationship-not-genuine', 'schengen-visa-refused-sweden'],
  },
  {
    slug: 'schengen-visa-refused-sweden',
    sv: 'visum-avslag',
    title: 'Schengen visa to Sweden refused: appeal or apply again?',
    kort: 'Visa refused',
    desc: 'Was your visa to Sweden refused? What the reasons on the refusal form mean, how to appeal to the embassy within three weeks, and when it is better to apply again.',
    lead: 'A visa refusal comes on a standard form with pre-printed reasons. The reasons are short, but they say a lot about what the embassy was missing. That decides whether you should appeal or submit a new application.',
    body: `
<h2>What the reasons mean</h2>
<p>The refusal has one or more boxes ticked. The most common say that the <b>purpose of the journey has not been justified</b>, that you have <b>not shown sufficient means</b> for the trip, or that the embassy <b>doubts that you will leave the Schengen area</b> before the visa expires.</p>

<h2>Apply again or appeal?</h2>
<ul>
<li><b>Was something specific missing</b>, such as travel insurance, bank statements or an invitation? A new, complete application is usually quickest.</li>
<li><b>Is the refusal based on an assessment</b> of your intention to return or your credibility? Then an appeal may be the right route, but it must answer the reasons directly and with evidence.</li>
</ul>

<h2>How to appeal</h2>
<ol>
<li>The appeal must be in writing and <b>reach the embassy within three weeks</b> of the day you received the decision.</li>
<li>Send it to the <b>embassy or consulate</b> that made the decision.</li>
<li>Include the case number from the decision, why you think the decision is wrong and what change you want, plus your name, date of birth, postal address and phone number.</li>
<li>The embassy first considers whether to change the decision. If it does not, the appeal goes on to a migration court in Sweden.</li>
</ol>
<p>A late appeal is dismissed, and then only a new application remains. Always read the appeal instructions in your decision.</p>

<h2>Request the case file</h2>
<p>The reasons on the form are brief. As a party you have the right to see the documents in your case, and they often show how the case officer reasoned. That is the best basis for both an appeal and a new application.</p>

<h2>Does a refusal affect future applications?</h2>
<p>The refusal is recorded in the EU's common visa system and is visible to other Schengen embassies. It does not close any doors, but your next application should clearly show what has changed or been added since last time.</p>

<h2>Your host in Sweden can help</h2>
<p>A detailed invitation, information about the host's housing and finances, and an explanation of how you know each other often carry a lot of weight, especially when the purpose of the trip or your return has been questioned.</p>`,
    kallor: [['Migrationsverket: If your visa application is refused (Swedish)', 'https://www.migrationsverket.se/du-har-fatt-beslut/besoka-sverige/du-har-fatt-nej-pa-din-ansokan-om-visum.html']],
    relaterat: ['refused-by-migrationsverket', 'how-to-write-an-appeal', 'long-processing-time'],
  },
  {
    slug: 'long-processing-time',
    sv: 'lang-handlaggningstid',
    title: 'Waiting too long for Migrationsverket? How to request a decision',
    kort: 'Long wait for a decision',
    desc: 'Waited more than six months for the Swedish Migration Agency? Under section 12 of the Administrative Procedure Act you can request a decision. How it works, and when to think twice.',
    lead: 'Waiting months for a decision is common, but you are not powerless. After six months you can demand that the agency decides your case. It is a strong tool, which is why it should be used with care.',
    body: `
<h2>The rule in Swedish law</h2>
<p>Under section 12 of the Administrative Procedure Act (förvaltningslagen) you may <b>request in writing that your case is decided</b> if it has not been decided within six months of your application. The agency then has <b>four weeks</b> either to decide the case or to reject your request in a separate decision. You can appeal that decision to a court, which examines whether the handling has been unnecessarily delayed.</p>
<p>The rule applies to cases you started yourself, such as an application for a residence permit or citizenship, that have not been decided at first instance. It does not apply to cases pending before a court.</p>
<p>The Swedish tool <a href="/verktyg/vantetid/">Väntat för länge?</a> calculates where you stand and drafts the request (in Swedish).</p>

<h2>Think before you request a decision</h2>
<p>The agency can decide the case on the material it has. If something is missing, or the rules have changed to your disadvantage, a request can lead to a faster <b>refusal</b>. Make sure that:</p>
<ul>
<li>everything has been submitted and you have answered every request for more information</li>
<li>your details on Mina sidor are correct, such as address and employment</li>
<li>you meet the requirements that apply today, not only those that applied when you applied</li>
</ul>
<p>The last point is especially important if you are waiting for citizenship. Read <a href="/en/guides/swedish-citizenship-new-rules-2026/">New rules for Swedish citizenship 2026</a>.</p>

<h2>Before six months have passed</h2>
<ul>
<li>Check that your application was complete when it arrived. If it was incomplete, the agency may consider that the case started later.</li>
<li>Answer requests for more information quickly and keep receipts for everything you send.</li>
<li>Report changes straight away, such as a new address or a new employer.</li>
</ul>
<p>The agency must also tell you itself if the decision will be significantly delayed.</p>`,
    kallor: [['Administrative Procedure Act (2017:900), section 12 (Swedish)', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/svensk-forfattningssamling/forvaltningslag-2017900_sfs-2017-900/']],
    relaterat: ['swedish-citizenship-new-rules-2026', 'refused-by-migrationsverket', 'how-to-write-an-appeal'],
  },
  {
    slug: 'relationship-not-genuine',
    sv: 'avslag-forhallande-seriost',
    title: 'Family permit refused because the relationship is "not genuine"',
    kort: 'Relationship questioned',
    desc: 'Was your residence permit as a spouse or partner in Sweden refused because the relationship was not considered genuine? How Migrationsverket reasons and how to answer the reasons.',
    lead: 'It is one of the most common reasons for refusal in family cases, and one of the most painful. But it is an assessment, not a finding of fact. An assessment can be answered.',
    body: `
<h2>What Migrationsverket assesses</h2>
<p>The applicant must make it <b>probable</b> that the relationship is genuine. It is an overall assessment. The case officer looks at, among other things:</p>
<ul>
<li>how and when you met, and how often you have met in person</li>
<li>how well you know each other's lives, families, work and daily routines</li>
<li>whether your statements match, especially in the interviews</li>
<li>how long the relationship has lasted and how you have kept in touch</li>
</ul>
<p>Often it is <b>contradictory statements</b> in the interviews that decide the case: different answers about where you met, about dates or about each other's families.</p>

<h2>How to answer the reasons</h2>
<ol>
<li><b>Request the interview records.</b> You need to see exactly what was said and how the questions were asked.</li>
<li><b>Go through each contradiction.</b> The decision should identify which statements are contradictory. If it does not, point that out. Then explain each contradiction specifically.</li>
<li><b>Look for common explanations.</b> Interpreting that fell short, different calendars, cultural differences in how a relationship is described, or a question that could be understood in two ways.</li>
<li><b>Show the relationship over time.</b> Messages, trips, photos from different occasions, money sent and statements from people who know you. A few clear examples are enough.</li>
<li><b>Ask for an oral hearing</b> if your credibility is what decides the case. It can be easier to explain yourself in court than on paper.</li>
</ol>

<h2>Check the child perspective</h2>
<p>If children are affected, their best interests must be considered and be visible in the decision. If that is missing, it is a separate point to raise in the appeal.</p>

<h2>The deadline</h2>
<p>The appeal must normally reach Migrationsverket within three weeks of the day you received the decision.</p>`,
    kallor: [['Migrationsverket: Appealing a decision (Swedish)', 'https://www.migrationsverket.se/Privatpersoner/Flytta-till-nagon-i-Sverige/Om-du-vill-overklaga.html']],
    relaterat: ['how-to-write-an-appeal', 'refused-by-migrationsverket', 'long-processing-time'],
  },
  {
    slug: 'swedish-citizenship-new-rules-2026',
    sv: 'medborgarskap-nya-regler-2026',
    title: 'New rules for Swedish citizenship 2026: what if you are still waiting?',
    kort: 'Citizenship 2026',
    desc: 'Since 6 June 2026 stricter requirements apply for Swedish citizenship, including to applications already waiting for a decision: eight years of residence, self-support and knowledge requirements. How your case is affected.',
    lead: 'On 6 June 2026 the requirements for Swedish citizenship became stricter. The rules came in without transitional provisions, so they also apply to you if you applied earlier and are still waiting.',
    body: `
<h2>What has changed</h2>
<ul>
<li><b>Residence:</b> the main rule is now eight years of residence in Sweden, instead of five.</li>
<li><b>Self-support:</b> a new requirement that you can support yourself.</li>
<li><b>Knowledge:</b> requirements for knowledge of the Swedish language and of Swedish society. The tests are being introduced in stages, starting with a test on Swedish society and followed later by a language test.</li>
<li><b>Good conduct:</b> the requirements for an honest and well-behaved way of life are stricter.</li>
<li><b>Notification:</b> only certain groups can become citizens by notification, such as adult Nordic citizens, stateless children and young adults born in Sweden. Everyone else must apply.</li>
</ul>

<h2>I applied before 6 June. Which rules apply?</h2>
<p>Migrationsverket assesses every case that had not been decided by 6 June 2026 under the new rules. That applies even if you applied long before and met the requirements when you applied.</p>

<h2>What you can do now</h2>
<ol>
<li><b>Check the requirements</b> as they stand today. Count your period of residence, review your income and find out which tests apply when your case will be decided.</li>
<li><b>Think before requesting a decision.</b> After six months you can ask for your case to be decided, but if you do not meet the new requirements the result will probably be a refusal. Sometimes it is better to wait until you do. Read more about <a href="/en/guides/long-processing-time/">long processing times</a>.</li>
<li><b>Refused under the new rules?</b> Check which requirement was not considered met and how your period of residence was counted. Calculation errors are common, for example around periods abroad. The deadline to appeal is normally three weeks.</li>
</ol>

<h2>Details change</h2>
<p>How the new requirements are applied, and which tests exist, may change over time. Always check Migrationsverket's own information on what applies when your case is decided.</p>`,
    kallor: [
      ['Migrationsverket: New rules for Swedish citizenship from 6 June (Swedish)', 'https://www.migrationsverket.se/nyheter/2026-06-05-nya-regler-for-svenskt-medborgarskap-galler-fran-6-juni.html'],
      ['Government bill 2025/26:175 (Swedish)', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/skarpta-krav-for-svenskt-medborgarskap_hd03175/html/'],
    ],
    relaterat: ['long-processing-time', 'refused-by-migrationsverket', 'how-to-write-an-appeal'],
  },
  {
    slug: 'maintenance-requirement-family',
    sv: 'forsorjningskrav-anhoriginvandring',
    title: 'Maintenance requirement for family reunification in Sweden – new rules from 1 October 2026',
    kort: 'Maintenance requirement for family',
    desc: 'What the maintenance requirement means when your family moves to Sweden, what changed on 1 October 2026, the two-year rule for sponsors with temporary permits, and what applies to extensions.',
    lead: 'On 1 October 2026 the rules for family reunification in Sweden became stricter. The amount went up, the requirement now also applies when family members extend their permits, and a sponsor who has a temporary permit must usually have lived here for two years. Here is how it fits together.',
    body: `
<h2>What the maintenance requirement is</h2>
<p>When a family member applies for a residence permit to live with you in Sweden, you as the <b>sponsor</b> (anknytningsperson) may have to show that you can support yourself and your family, and that you have housing of sufficient size and standard. Support is counted as what is left each month after housing costs have been paid.</p>
<p>The requirement does not apply in every situation. There are exceptions, for example in some cases where the sponsor has been granted protection in Sweden and the family existed before they came here. Which rules apply depends on your and your family's situation.</p>

<h2>What changed on 1 October 2026</h2>
<ul>
<li><b>A higher amount.</b> The amount the sponsor must have left after housing costs was raised. The figure is recalculated, so always check the current amount with Migrationsverket before you apply.</li>
<li><b>It now applies to extensions too.</b> Previously, support was mainly assessed at the first application. Now the requirement also applies when a family member applies for an extension. For extensions, the family members' own income can normally also be counted if you live in the same household.</li>
<li><b>Two-year rule.</b> If the sponsor has a temporary residence permit, they must as a main rule have lived in Sweden with a residence permit for two years when the family applies. There are exceptions, including for refugees whose relationship existed before they came to Sweden.</li>
</ul>

<h2>The transitional rule to know about</h2>
<p>If the family member was granted their permit <b>before 1 October 2026</b> and applies for an extension <b>no later than 1 October 2027</b>, the higher amount does not apply. From 2 October 2027 the higher amount applies to all applications. If you need to extend within the next year it pays not to wait too long, but no earlier than extensions may be applied for.</p>

<h2>Common reasons for refusal</h2>
<ul>
<li><b>The income is not lasting.</b> A probationary or short temporary job can carry less weight than a permanent one. Include your employment contract, payslips and ideally a statement of how long the job lasts.</li>
<li><b>The housing is not enough.</b> A first-hand tenancy or owned home with enough rooms for the family carries most weight. A sublet must last long enough.</li>
<li><b>The calculation is wrong.</b> Check how the authority did its sums. Mistakes in housing costs or in which income was counted are more common than you would think, and they can be appealed.</li>
</ul>

<h2>Young adults</h2>
<p>From 1 October 2026, young adults who were granted a permit as children can apply for an extension based on their ties to their parents if they are between 18 and 21, or older if they live with the parent and are particularly dependent on them. There are also temporary rules until 31 December 2027. They cover young adults with a removal decision, and applications for work or study permits that may be made from inside Sweden. Read the conditions carefully on Migrationsverket's website.</p>

<p>Refused because of the maintenance requirement? Read <a href="/en/guides/refused-by-migrationsverket/">Refused by Migrationsverket</a> on how to work out your deadline.</p>`,
    kallor: [
      ['Migrationsverket: New rules for family reunification and young adults from 1 October (Swedish)', 'https://www.migrationsverket.se/nyheter/nyhetsarkiv/2026-10-01-nya-regler-for-anhoriginvandring-och-unga-vuxna-fran-1-oktober.html'],
      ['Government bill 2025/26:301 Stricter conditions for family reunification (Swedish)', 'https://data.riksdagen.se/dokument/hd03301'],
    ],
    relaterat: ['relationship-not-genuine', 'extending-a-residence-permit', 'refused-by-migrationsverket'],
  },
  {
    slug: 'work-permit-salary-requirement',
    sv: 'arbetstillstand-lonekrav',
    title: 'Swedish work permit salary requirement 2026 – 90 percent of the median salary',
    kort: 'Work permit salary requirement',
    desc: 'Since 1 June 2026 the salary for a Swedish work permit must be at least 90 percent of the median salary. How it is calculated, which occupations have a lower level, what applies to extensions, and other changes.',
    lead: 'Since 1 June 2026 the salary for a Swedish work permit must be at least 90 percent of the median salary in Sweden. The transitional rule for extensions has now ended. Here is what it means for you and your employer.',
    body: `
<h2>How much the salary must be</h2>
<p>The monthly salary must be <b>at least 90 percent of the median salary</b> published by Statistics Sweden (SCB) that applies when you apply. With the median of 38,300 SEK that applies from 16 June 2026, the requirement is <b>34,470 SEK a month</b>. The amount changes when SCB publishes a new median, so always check the current figure with Migrationsverket.</p>
<p>The salary must also be in line with Swedish collective agreements or what is customary in the occupation. Meeting the amount is not enough if the pay is still below the agreed level.</p>

<h2>Occupations and groups with a lower level</h2>
<p>For some occupations and groups the level is <b>75 percent of the median</b> instead, currently 28,725 SEK. These include:</p>
<ul>
<li>some health and care occupations, such as assistant nurses and care assistants</li>
<li>some technical occupations, such as IT technicians, welders and maintenance mechanics</li>
<li>some occupations in farming, forestry and the food industry</li>
<li>people who have studied or done research in Sweden and are applying for their first work permit, for a limited time</li>
<li>foreign-trained doctors, dentists and nurses who are obtaining a Swedish licence</li>
</ul>
<p>The list of occupations is in the Aliens Ordinance and can change. If your occupation is no longer on the list when you extend, the normal 90 percent level applies.</p>

<h2>Extensions</h2>
<p>During a transitional period, people who applied for an extension <b>by 1 December 2026</b> could be assessed against the old 80 percent level. That period is over. If you apply for an extension now, the new requirement applies. If your salary is below the level, talk to your employer well before your permit expires. See also <a href="/en/guides/extending-a-residence-permit/">Extending a residence permit</a>.</p>

<h2>Other changes from 1 June 2026</h2>
<ul>
<li><b>Health insurance.</b> If you will be in Sweden for one year or less, you must have, or have applied for, comprehensive health insurance.</li>
<li><b>Closer checks on employers.</b> A permit can be refused if the employer has, for example, been convicted of certain offences or sanctioned for employing people without work permits.</li>
<li><b>New offences.</b> Exploiting foreign workers and trading in work permits are now crimes. If someone asks you to pay for a work permit or a job, treat it as a warning sign.</li>
<li><b>EU Blue Cards</b> can now be valid for up to four years.</li>
</ul>

<h2>Common reasons for refusal</h2>
<ul>
<li>The salary in the job offer is below the level, for example because it is stated per hour and part time.</li>
<li>Insurance is missing or not taken out by the employer.</li>
<li>For extensions: pay or conditions during the previous period did not match what the permit was based on. Keep your payslips for the whole period.</li>
</ul>`,
    kallor: [
      ['Migrationsverket: Salary requirement for work permits (Swedish)', 'https://www.migrationsverket.se/ordforklaringar/lonekrav-for-arbetstillstand.html'],
      ['Migrationsverket: New rules for work permits from 1 June 2026 (Swedish)', 'https://www.migrationsverket.se/nyhetsarkiv/nyareglerforarbetstillstandfran1juni2026.5.4d7d222919d2a911cf74c2.html'],
    ],
    relaterat: ['extending-a-residence-permit', 'refused-by-migrationsverket', 'long-processing-time'],
  },
  {
    slug: 'removal-after-final-refusal',
    sv: 'utvisning-efter-avslag',
    title: 'Final refusal in Sweden – what happens now?',
    kort: 'After a final refusal',
    desc: 'When a refusal with a removal decision can no longer be appealed in Sweden: time for voluntary departure, entry bans, impediments to enforcement and when the decision stops applying.',
    lead: 'Once a decision has become final (laga kraft) it can no longer be appealed. That does not mean every door is closed. Here is what applies, and what is important not to get wrong.',
    body: `
<h2>What a final decision means</h2>
<p>A decision becomes final when it can no longer be appealed, either because the deadline has passed or because the court has had the last word. If the decision includes refusal of entry or expulsion (avvisning or utvisning), it is then to be enforced, which means you are to leave Sweden.</p>

<h2>Time for voluntary departure</h2>
<p>The decision usually states how long you have to leave voluntarily. If you leave within that time you can usually avoid an entry ban. If you do not leave in time, Migrationsverket can decide on an <b>entry ban</b>. It applies throughout the Schengen area and can last up to five years, longer if the person is considered a serious threat to public order and security.</p>

<h2>When the decision stops applying</h2>
<p>Since 1 April 2025, a refusal-of-entry or expulsion decision from Migrationsverket or a migration court stops applying <b>five years from the day you left the country</b> in line with the decision. If an entry ban runs longer, the decision applies until the ban ends. This means a decision does <b>not</b> expire while you stay in Sweden, as many people believe based on the older rules.</p>

<h2>Impediments to enforcement</h2>
<p>If something new has happened since the decision, there may be an impediment to enforcing it. Examples are a serious illness, the country you are to go to refusing to accept you, or a risk of persecution because of something that has not been assessed before.</p>
<ul>
<li>Migrationsverket can grant a permit on its own initiative if there is an impediment (Chapter 12, Section 18 of the Aliens Act).</li>
<li>You can also invoke <b>new circumstances</b> yourself and ask for a new assessment (Chapter 12, Section 19). The bar is high: the circumstances must be new, they must be likely to amount to a lasting impediment, and you must not have been able to raise them before, or must have a valid excuse for not doing so.</li>
</ul>
<p>Repeating reasons that have already been assessed will not lead to a new assessment. What matters is whether there is something genuinely new.</p>

<h2>Applying on other grounds</h2>
<p>The option to switch from asylum to a work permit from inside Sweden (spårbyte) has been abolished. Other permits, such as for work or family, must as a main rule be applied for from your home country after you have left. There are temporary exceptions, including for young adults who were granted permits as children. See the <a href="/en/guides/maintenance-requirement-family/">family reunification guide</a> for the new rules.</p>

<h2>Getting help</h2>
<p>In cases about impediments to enforcement you may sometimes be entitled to public counsel. Ask for it. I can help you see whether there is anything new worth raising and put the evidence together, but I cannot promise any outcome.</p>`,
    kallor: [
      ['Riksdag committee report 2024/25:SfU17 (Swedish)', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/betankande/preskription-av-avlagsnandebeslut-avskaffande-av_hc01sfu17/'],
      ['Government bill 2024/25:92 (Swedish)', 'https://www.riksdagen.se/sv/dokument-och-lagar/dokument/proposition/preskription-av-avlagsnandebeslut-och-vissa-fragor-om_hc0392/'],
    ],
    relaterat: ['refused-by-migrationsverket', 'how-to-write-an-appeal', 'maintenance-requirement-family'],
  },
  {
    slug: 'extending-a-residence-permit',
    sv: 'forlanga-uppehallstillstand',
    title: 'Extending a Swedish residence permit – how to avoid the most common mistakes',
    kort: 'Extending your permit',
    desc: 'When and how to apply to extend a Swedish residence or work permit, whether you can stay and work while you wait, why you should avoid travelling, and the new requirements in 2026.',
    lead: 'The most important thing about an extension is to apply before your current permit expires. If you do, you can usually stay, and often work, while you wait. Here is the rest of what you need to know.',
    body: `
<h2>Apply before your permit expires</h2>
<p>Your application must reach Migrationsverket <b>before your current permit stops being valid</b>. If you apply too late it becomes a new first application, and you may then have to apply from your home country. There is also an earliest date from which you may apply, which Migrationsverket states for each permit type.</p>

<h2>Can you stay and work while you wait?</h2>
<ul>
<li><b>Staying:</b> if you applied in time you can usually stay in Sweden until the decision, even if your old card expires.</li>
<li><b>Working:</b> if you have had a work permit for at least six months and applied for an extension before it expired, you may keep working while you wait. If you have had it for a shorter time, this does not apply.</li>
<li><b>Show your employer:</b> keep the confirmation that your application was received. It shows that you applied in time.</li>
</ul>

<h2>Avoid travelling</h2>
<p>You need a valid permit to re-enter Sweden. If you travel while your application is being processed and your card has expired, you may have to stay abroad until the decision. If you must travel, find out what applies to you first.</p>

<h2>New requirements that affect extensions in 2026</h2>
<ul>
<li><b>Work permits:</b> the salary must now be at least 90 percent of the median salary for extensions too. The transitional rule only covered applications received by 1 December 2026. Read <a href="/en/guides/work-permit-salary-requirement/">Work permit salary requirement</a>.</li>
<li><b>Family:</b> since 1 October 2026 the maintenance requirement is also assessed for extensions. Read <a href="/en/guides/maintenance-requirement-family/">Maintenance requirement for family reunification</a>.</li>
</ul>

<h2>Common mistakes</h2>
<ul>
<li><b>Pay dropped during the period.</b> When a work permit is extended, Migrationsverket checks that pay and conditions throughout the previous period matched what the permit was based on. A period of too-low pay can lead to refusal. There are exceptions, for example if the employer discovered and corrected the error on their own.</li>
<li><b>Changing employer without a new permit.</b> During the first years a work permit is tied to a specific employer and occupation.</li>
<li><b>An incomplete application.</b> The application waits until what is missing has come in. Send everything from the start.</li>
</ul>
<p>Has processing dragged on? Read <a href="/en/guides/long-processing-time/">Long processing time</a>.</p>`,
    kallor: [
      ['Migrationsverket: You have applied for an extension (work, Swedish)', 'https://www.migrationsverket.se/du-vantar-pa-beslut/arbeta/du-har-ansokt-om-forlangning.html'],
      ['Migrationsverket: Salary requirement for work permits (Swedish)', 'https://www.migrationsverket.se/ordforklaringar/lonekrav-for-arbetstillstand.html'],
    ],
    relaterat: ['work-permit-salary-requirement', 'maintenance-requirement-family', 'long-processing-time'],
  },
];
