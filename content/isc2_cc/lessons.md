## The goals of security | C1.1
model: Every safeguard protects at least one of three goals: confidentiality, integrity or availability. Then ask who did it, and whether you can prove it.
flow: Claim an identity > Verify it with a factor > Check what it may do > Record what it did > Review the record
trap: Confidentiality keeps outsiders out. Privacy is about whether the data should be collected or shared at all.
example: A shop sells its customers' email addresses. The list was encrypted, so confidentiality held, but privacy was broken.
point: Hashes and digital signatures protect integrity. Backups and spare power protect availability.
point: Knowledge, possession and inherence are the three classic factors. Two from one group count as one.
point: Data in use is the hardest state to protect, because it sits readable in memory.
point: Logs support investigations and make it hard to deny an action.
src: cc 1.1

## Managing risk | C1.2
model: Risk is a weakness that a threat could use, weighed by how likely it is and how much it would hurt. You can reduce it, share it, avoid it or accept it, but someone has to choose.
flow: Identify the risk > Assess likelihood and impact > Choose a treatment > Put it in place > Monitor and review
trap: Buying insurance does not remove accountability, and ignoring a risk is not accepting it.
example: A shop's old till cannot be patched. It is moved to its own network, which mitigates, and the owner signs off what is left, which accepts.
point: Risk is likelihood times impact, and it never reaches zero.
point: Inherent risk comes before controls. Residual risk is what remains after them.
point: Words and colors make an assessment qualitative. Money and rates make it quantitative.
point: Accepting a risk needs a named owner and a signature.
src: cc 1.2

## The documents behind security | C1.3
model: Think of a ladder from why to how. Laws set the outer limits, policy sets direction, standards make it specific, and procedures give the steps.
flow: Law or regulation > Policy > Standard > Procedure
trap: Must do, in one sentence, is a policy. Must use AES-256 is a standard. Click here, then here, is a procedure. You may want to is a guideline.
example: Policy: protect laptops. Standard: full-disk encryption with AES-256. Procedure: the ten steps to turn it on.
point: Policies, standards and procedures are mandatory. Guidelines are optional.
point: Laws such as GDPR and HIPAA are mandatory. PCI DSS binds through contracts.
point: NIST CSF 2.0 has six functions: Govern, Identify, Protect, Detect, Respond and Recover.
point: ISO/IEC 27001 can be certified. ISO/IEC 27002 explains the controls.
src: cc 1.3

## Sorting safeguards | C1.4
model: Sort every safeguard twice. First by how it operates: technical, administrative or physical. Then by when it acts: before, during or after an incident.
flow: Directive: say what is required > Deterrent: discourage the attempt > Preventive: stop it > Detective: notice it > Corrective: repair the damage > Recovery: rebuild after a disaster
trap: Look at what the safeguard does in the question. A camera that people can see deters, and its recording detects.
example: An old server cannot be patched, so it moves to a restricted network with extra monitoring. That is a compensating control.
point: Background checks, training and audits are administrative.
point: Cooling, fire suppression and guards are physical.
point: Corrective controls fix one incident. Recovery controls rebuild after a severe one.
point: A sign that states a rule is directive. A sign that warns of cameras is a deterrent.
src: cc 1.4

## Acting ethically | C1.5
model: The ISC2 canons are in order. When two duties clash, the earlier one wins.
flow: Protect society and the common good > Act honorably, honestly and legally > Serve principals with diligence and competence > Advance and protect the profession
trap: Diligence is checking. Care is acting on what you found.
example: An employer asks you to hide a flaw that endangers the public. The first canon outranks the duty to the employer.
point: The canons keep a fixed order: society, honor, principals, profession.
point: Due care is acting sensibly. Due diligence is checking that it works.
point: Report a conflict of interest even when you believe you can stay fair.
point: Sharing real exam questions breaks the code.
src: cc 1.5

## Governance, risk and compliance together | C2.1
model: Governance sets direction, risk management handles what threatens it, and compliance proves the rules were followed. Kept apart, they repeat work and leave gaps.
flow: Set goals and risk appetite > Score and rank the risks > Treat the ones that matter > Collect evidence > Report to leadership
trap: The board and senior leaders hold final accountability. The CISO runs the program on their behalf.
example: One access review serves the risk register, the auditor and the budget request, because all three teams share one platform.
point: NIST CSF 2.0 has six functions: Govern, Identify, Protect, Detect, Respond and Recover.
point: ISO/IEC 27001 is a management standard that an organization can be certified against.
point: COBIT keeps governing apart from managing.
point: A data owner is a business leader who classifies the data and approves access to it.
src: cc 2.1

## Removing single points of failure | C2.2
model: Redundancy means that no single server, link or person can stop a vital process. Decide how long you can be down, then build to match.
flow: Measure the cost of downtime > Set the outer limit > Set RTO inside that limit > Set RPO for data loss > Choose backups and a site > Test the recovery
trap: RTO must be shorter than the maximum tolerable downtime. If both are eight hours, there is no margin at all.
example: Payroll can lose 15 minutes of data, so copies run at least every 15 minutes.
point: Business continuity keeps the business alive. Disaster recovery brings technology back online.
point: A full backup restores in one step. Incremental copies are quick to make, but one damaged link breaks the chain.
point: Keep one copy that is offline or cannot be changed, so that ransomware cannot reach it.
point: A key employee can be a single point of failure too.
src: cc 2.2

## Habits that protect everyone | C2.3
model: Culture starts at the top. When leaders follow the rules and thank people who report mistakes, problems surface early.
flow: Leaders set the example > Remind everyone of daily habits > Train each role for its risks > Run a practice lure > Coach at once > Track clicks and reporting speed
trap: Punishing people who click teaches them to hide it. Blame-free reporting speeds up containment.
example: An employee admits to clicking a link within a minute, and the account is reset before anyone uses it.
point: Awareness builds habits, training builds job skills and education teaches theory.
point: Spear phishing targets a team, whaling an executive, and quishing hides the link in a QR code.
point: Tailgating happens unnoticed. In piggybacking, an employee knowingly holds the door.
point: Long passwords checked against known leaks beat forced changes and odd characters.
src: cc 2.3

## Measuring security | C2.4
model: A performance indicator asks how well we did. A risk indicator asks whether trouble is growing. Both need a direction and an audience.
flow: Decide the question > Pick a measure > Collect it the same way each time > Compare over time > Act on it
trap: A number without a trend or a target tells a leader very little.
example: Overdue patches rose from 12 to 40 in a quarter. That risk indicator moves before any incident does.
point: A KPI shows how well the work is done. A KRI warns that risk is rising. A KCI shows whether a control works.
point: Numbers are quantitative. Ratings and opinions are qualitative.
point: Analysts need live dashboards. Leaders need short scorecards.
point: Watch AI systems for drift, because accuracy can fade.
src: cc 2.4

## Life of an account | C3.1
model: Every account should be born with a reason, change when the job changes, and end when the person leaves.
flow: Request and approve > Provision by role > Use and monitor > Review access > Deprovision
trap: Moves are riskier than joins. When someone changes role, remove the old rights as well as adding the new ones.
example: A clerk moves from Payments to HR and keeps payment approval. The quarterly review catches it.
point: Joiner, mover and leaver are the three moments that change access.
point: Remove old rights first when someone changes role, or privileges pile up.
point: Reviews ask managers to keep or remove each right.
point: SCIM automates accounts. SAML and OpenID Connect handle sign-in.
point: Service accounts and bots need owners, reviews and an end date too.
point: OAuth grants access. OpenID Connect proves identity.
src: cc 3.1

## Who may do what | C3.2
model: Access models differ in who decides. Labels decide in mandatory, owners in discretionary, job roles in role-based, and context in attribute-based.
flow: Mandatory: labels and clearance + Discretionary: the owner's choice + Role-based: the job + Attribute-based: user, device, place and time
trap: Least privilege limits how much one person can do. Separation of duties makes sure one person cannot finish a sensitive task alone.
example: A buyer can create a supplier but not pay it. That is separation of duties, enforced through roles.
point: MAC uses labels, DAC uses owners, RBAC uses jobs and ABAC uses attributes.
point: Rule-based control applies the same fixed rules to everyone.
point: Implicit deny blocks whatever no rule allows.
point: Need to know limits people who already hold the right clearance.
point: Just-in-time access shortens the time that powerful rights exist.
point: Separation of duties needs two people for one sensitive task.
src: cc 3.2

## How networks carry data | C4.1
model: Picture layers that wrap and unwrap a message. Each layer has its own address, its own devices and its own attacks.
flow: Physical > Data link > Network > Transport > Session > Presentation > Application
trap: Switches use MAC addresses at layer 2. Routers use IP addresses at layer 3. Ports belong to layer 4.
example: A page does not load. The cable is fine, the address is right, but port 443 is blocked, so look at layer 4.
point: TCP confirms delivery. UDP is faster and does not.
point: Learn the pairs: Telnet 23 becomes SSH 22, HTTP 80 becomes HTTPS 443, LDAP 389 becomes LDAPS 636.
point: Enterprise Wi-Fi checks each user through 802.1X and RADIUS. Personal Wi-Fi shares one passphrase.
point: WPA3 resists offline guessing. WEP is broken.
point: Private ranges start with 10, 172.16 to 172.31, and 192.168.
point: IPsec tunnel mode hides the original addresses. Transport mode does not.
src: cc 4.1

## Zones, layers and zero trust | C4.2
model: In a flat network one breach reaches every server. Good design splits it into zones, stacks independent layers and trusts no request by default.
flow: Place public servers in the screened subnet > Split the inside into VLANs > Filter traffic at each gateway > Limit traffic between servers > Verify every request
trap: A VLAN separates broadcast traffic but inspects nothing. The access rules at the gateway do the protecting.
example: A breached web server tries to reach a file server. Micro-segmentation blocks the attempt and logs it.
point: Firewalls divide systems into untrusted, screened and trusted zones.
point: An access port carries one VLAN. A trunk port carries many, each marked with a tag.
point: Defense in depth works only if the layers do not depend on each other.
point: In zero trust, the policy engine decides, the administrator opens the session and the enforcement point guards it.
src: cc 4.2

## Cloud basics | C4.3
model: The more the provider runs, the less you patch. Whatever you rent, your data and who can reach it stay your job.
flow: IaaS: you patch the operating system + PaaS: you bring code and data + SaaS: you manage users and settings + Always yours: data and access
trap: Most cloud exposures are customer settings, not provider failures.
example: A public storage folder leaks records. The provider's building was fine. The customer's sharing setting was not.
point: You always own your data, your settings and your identities.
point: NIST names five traits: self-service, broad access, pooling, elasticity and measured service.
point: Hybrid joins different kinds of cloud. Multi-cloud uses several providers.
point: In IaaS you still patch the operating system.
src: cc 4.3

## Data from creation to destruction | C5.1
model: A label decides how data is handled at every step. Encryption keeps it secret, and hashing shows whether it changed.
flow: Label by sensitivity > Encrypt where it is stored > Control how it is shared > Keep it only as long as required > Sanitize the media
trap: Anonymized data can never be linked back. Pseudonymized data can, so it is still personal data.
example: Old hard drives are degaussed. The solid-state drives next to them are shredded, because a magnetic field does nothing to them.
point: Symmetric encryption is fast. Asymmetric encryption solves the key exchange problem.
point: A password hash needs a random salt and a slow algorithm.
point: Tokenization swaps a value for a stand-in and keeps the real one in a vault.
point: DLP watches email, USB ports and uploads for sensitive data.
src: cc 5.1

## Daily watch | C5.2
model: Logs are the memory of a network. Triage turns that memory into a short list of things worth a person's time.
flow: Collect logs centrally > Correlate events > Raise an alert > Triage by likely harm > Escalate or close with a note
trap: An indicator without context is only data. Ask who, what and why it matters here.
example: Failed sign-ins on a test box can wait. One successful sign-in to payroll from a new country cannot.
point: An event is anything that happens. An alert needs a look. An incident does harm or is about to.
point: A false negative is the most dangerous result, because nobody looks.
point: STIX describes threat information. TAXII delivers it.
point: Rank alerts by asset, severity and confidence, not by arrival time.
src: cc 5.2

## Being ready for incidents | C5.3
model: The plan is written on calm days so that nobody has to invent it on a bad one.
flow: Prepare > Detect and analyze > Contain, eradicate and recover > Review and improve
trap: Contain before you clean. Wiping a machine first can destroy evidence.
example: A tabletop exercise reveals that nobody has the after-hours number for legal. It is fixed before a real incident.
point: NIST now ties incident response to all six CSF functions.
point: Short-term containment stops the spread. Long-term containment keeps the business running while you rebuild.
point: A tabletop exercise is a discussion and costs nothing in downtime.
point: Chain of custody records who held each item, and when.
src: cc 5.3

## The life of an asset | C5.4
model: An unknown system cannot be protected. Track each asset from the plan to buy it until its data is wiped.
flow: Plan and acquire > Deploy with a secure baseline > Operate and patch > Retire at end of life > Sanitize and dispose
trap: End of support means that no more security patches will come, even if the system still runs well.
example: A change request for a router includes an impact analysis, a staging test and a rollback plan, so a failed update costs only ten minutes.
point: An inventory lists owners, locations and importance, and it includes cloud services and AI tools.
point: Hardening removes default logins, unneeded services and open ports.
point: A change is requested, analyzed, approved, tested, scheduled, made and then reviewed.
point: Version control shows who changed a setting and lets a team roll it back.
src: cc 5.4

## Red, blue and purple | C5.5
model: Assumptions are not evidence. Regular tests show whether controls stop an attack before a real attacker does.
flow: Agree on the rules > Scan for known weaknesses > Try to exploit them safely > Report what was reached > Fix and test again
trap: A scan is broad, automated and does not break in. A penetration test is narrower and proves what an attacker could do.
example: The red team tries one technique while the blue team watches its screens. They fix the missing alert together before trying the next.
point: Red attacks, blue defends, and purple brings them together to improve detection.
point: Static testing reads source code. Dynamic testing probes the running app from outside.
point: Threat modeling looks for weak spots before the code is written.
point: Physical tests check doors, badges and staff habits.
src: cc 5.5
