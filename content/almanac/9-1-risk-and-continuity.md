## Personally identifiable information | concept | C1.1 S3.3 S5.4
is: Any data that points to one person, alone or combined with other data.
seen: A sign-up sheet lists full names, birthdays and phone numbers.
near: Protected health information
myth: Only a passport or ID number counts.
truth: Harmless-looking details can identify someone once they are combined.
src: cc 1.1

## Protected health information | concept | C1.1 S3.3
is: Health details that are tied to a specific person.
seen: A clinic's spreadsheet lists patients next to their diagnoses.
near: Personally identifiable information
myth: Only hospitals have to care about it.
truth: Insurers, clinics and the vendors who handle it for them carry duties too.
src: cc 1.1

## Authentication factor | concept | C1.1 S4.6
is: One kind of proof of identity: something you know, have or are.
seen: A login asks for a PIN and then a fingerprint.
near: Multifactor authentication
myth: A password plus a PIN is two of them.
truth: Both are things you know, so they count once.
src: cc 1.1; secplus 4.6

## Threat | concept | C1.2 S5.2
is: Anything that could harm an asset, such as a person, an event or a failure.
seen: A typhoon is forecast to cross the city where the only data center sits.
near: Vulnerability; Risk
myth: It is the same as a weakness.
truth: A weakness is the gap. This is what could use the gap.
src: cc 1.2; secplus 5.2

## Exploit | concept | C1.2 S2.3 P4.1
is: The tool or technique that takes advantage of a weakness.
seen: A tester runs published code that turns an unpatched bug into a remote shell.
near: Vulnerability
myth: Every weakness comes with one.
truth: Many weaknesses never get a working one, which is why ranking matters.
src: cc 1.2; secplus 2.3

## Inherent risk | concept | C1.2 S5.2 Y2.4
is: The exposure that exists before any controls are in place.
seen: A team scores a new payment site before adding a firewall, logging or backups.
near: Residual risk
myth: It is what is left at the end.
truth: It is the starting point. What is left after controls has its own name.
src: cc 1.2; cysa 2.4

## Residual risk | concept | C1.2 S5.2 Y2.4
is: The exposure that remains after controls are working.
seen: After patching and MFA, the team records that a small chance of account theft remains.
near: Inherent risk; Risk acceptance
myth: Good controls bring it to zero.
truth: It never reaches zero. Leadership decides whether what remains is acceptable.
src: cc 1.2; cysa 2.4

## Risk tolerance | concept | C1.2 S5.2 Y2.4
is: How far a result may drift from the target before someone must act.
seen: Leadership accepts up to 2 hours of downtime a month for the portal, and no more.
near: Risk appetite
myth: It means the same as risk appetite.
truth: Appetite is the total risk a company will take on. This sets the limit around one target.
up: NIST CSF 2.0: Govern
src: cc 1.2; secplus 5.2; cysa 2.4

## Qualitative risk assessment | process | C1.2 S5.2
is: Ranks risks with words or scales, such as low, medium and high.
seen: A workshop places each concern on a colored grid of likelihood and impact.
near: Quantitative risk assessment
myth: It is guesswork, so it has no value.
truth: It is fast and suits harms that are hard to price, such as reputation.
up: NIST CSF 2.0: Identify
src: cc 1.2

## Quantitative risk assessment | process | C1.2 S5.2
is: Puts money and probability on a risk so that costs can be compared.
seen: An analyst shows that a 30,000 control prevents 80,000 in expected yearly losses.
near: Qualitative risk assessment; Annualized loss expectancy
myth: It is always the better method.
truth: It needs reliable history and asset values, which many teams lack.
up: NIST CSF 2.0: Identify
src: cc 1.2

## Exposure factor | concept | C1.2 S5.2 S4.3
is: How much of an asset one incident would destroy, as a percentage of its value.
seen: A flood would ruin about 40 percent of the warehouse stock.
near: Annualized rate of occurrence; Single loss expectancy
myth: It is how often the incident happens.
truth: Frequency is the annualized rate of occurrence. This one is a percentage of value.
src: cc 1.2; secplus 4.3

## Single loss expectancy | concept | C1.2 S5.2 Y2.4
is: The money lost each time an incident happens: asset value times exposure factor.
seen: One server room fire would cost 50,000 of a 200,000 room.
near: Annualized loss expectancy; Exposure factor
myth: It already covers a whole year.
truth: It covers one event. Multiply by the yearly rate to get the annual figure.
src: cc 1.2; secplus 5.2; cysa 2.4

## Annualized rate of occurrence | concept | C1.2 S5.2 Y2.4
is: How many times an incident is expected to happen in a year.
seen: Records show the branch loses power about once every two years, so the figure is 0.5.
near: Exposure factor; Annualized loss expectancy
myth: It must be a whole number.
truth: Rare events give fractions. Once in ten years is 0.1.
src: cc 1.2; secplus 5.2; cysa 2.4

## Guideline | concept | C1.3 S5.1
is: Recommended advice that leaves room for judgment.
seen: A page of tips suggests ways to build a memorable passphrase.
near: Standard; Policy
myth: Ignoring it is a violation.
truth: It is optional. Policies, standards and procedures are the mandatory ones.
up: NIST CSF 2.0: Govern
src: cc 1.3; secplus 5.1

## Acceptable use policy | concept | C1.3 S5.1 S5.6
is: The rules for what people may do with company systems.
seen: New hires sign a page that bans personal crypto mining on work laptops.
near: Policy
myth: It only covers web browsing.
truth: It covers systems, accounts, devices and data.
up: NIST CSF 2.0: Govern
src: cc 1.3; secplus 5.1; cysa 1.6

## GDPR | framework | C1.3 S5.4 P1.1 Y2.4
is: The European law that protects personal data and gives people rights over it.
seen: A company in Manila must answer when a customer in Spain asks for a copy of their data.
near: HIPAA; Regulation
myth: It only applies to companies based in Europe.
truth: It follows the people. Handling EU residents' data can bring a foreign company into scope.
src: cc 1.3; secplus 5.4; pentest 1.1; rc 7.2; cysa 2.4

## HIPAA | framework | C1.3 S5.4 P1.1 Y2.4
is: The US law that protects patient health information.
seen: An American clinic must limit who can open patient charts.
near: GDPR; Protected health information; Regulation
myth: It covers all personal data in the US.
truth: It covers health information held by certain organizations and their partners.
src: cc 1.3; pentest 1.1; rc 7.2; cysa 2.4

## PCI DSS | framework | C1.3 S5.4 P1.1 Y2.4
is: The contract-based standard for anyone who handles payment card data.
seen: An online shop must get a yearly penetration test because it processes cards.
near: Regulation
myth: It is a government law.
truth: It is an industry requirement, enforced through contracts with banks and card brands.
src: cc 1.3; pentest 1.1; rc 7.2; cysa 2.4

## ISO/IEC 27001 | framework | C1.3 C2.1 S5.1 P1.1
is: The certifiable international standard for running a security management system.
seen: An auditor checks how a firm manages, reviews and improves its security program.
near: NIST Cybersecurity Framework
myth: It is a list of firewall settings.
truth: It is about managing security. Its companion, ISO/IEC 27002, explains the controls.
src: cc 2.1; pentest 1.1

## NIST Risk Management Framework | framework | C1.3 C2.1
is: Seven steps for choosing, checking and authorizing controls: prepare, categorize, select, implement, assess, authorize, monitor.
seen: A senior official signs off on a system before it goes live, based on assessed controls.
near: NIST Cybersecurity Framework
myth: It is another name for the CSF.
truth: The CSF describes outcomes. This one is a step-by-step process for a system.
src: cc 1.3

## CIS Controls | framework | C1.3 S4.1 Y2.4
is: A ranked list of 18 practical safeguards, grouped by how mature an organization is.
seen: A small office starts with the first group: know your devices, software and accounts.
near: Security benchmark
myth: Every company must do all of them at once.
truth: Implementation groups let a small team begin with the essentials.
src: cc 1.3; cysa 2.4

## COBIT | framework | C2.1 S5.1
is: A framework that separates governing IT from managing it.
seen: A board committee sets direction while IT management plans, builds and runs.
near: Security governance
myth: It is a technical hardening guide.
truth: It is about oversight and goals, not settings.
up: NIST CSF 2.0: Govern
src: cc 2.1

## Deterrent control | control | C1.4 S1.1 Y2.4
is: Discourages someone from trying in the first place.
seen: A sign at the gate warns that the area is under camera surveillance.
near: Preventive control; Directive control
myth: It physically stops an intruder.
truth: It only changes their mind. Stopping them is the preventive control's job.
src: secplus 1.1; cysa 2.4

## Corrective control | control | C1.4 S1.1 Y2.4
is: Fixes damage and removes the cause after an incident.
seen: A team wipes an infected laptop and closes the hole that let the malware in.
near: Recovery control
myth: It works before the attack.
truth: It acts afterward. Preventive controls act before.
src: secplus 1.1; cysa 2.4

## Directive control | control | C1.4 S1.1 Y2.4
is: Tells people what they must do.
seen: A posted procedure says visitors must be escorted at all times.
near: Deterrent control; Policy; Administrative control
myth: It enforces itself.
truth: It relies on people following it, so it needs other controls beside it.
src: secplus 1.1; cysa 2.4

## Recovery control | control | C1.4
is: Brings operations back after a severe disruption.
seen: Staff switch the payroll system over to the alternate site after a fire.
near: Corrective control
myth: It is the same as fixing one infected machine.
truth: It restores whole services. Smaller repairs are corrective.
up: NIST CSF 2.0: Recover
src: cc 1.4

## Operational control | control | S1.1 P1.5
is: A safeguard that people carry out day to day.
seen: A guard checks badges at the start of every shift.
near: Administrative control; Physical control
myth: It must be a piece of software.
truth: It is about people and routines, such as training and log review.
src: pentest 1.5

## Job rotation | control | P1.5 S5.1 C3.2
is: Moves people between roles so that one person never owns a process for too long.
seen: A new clerk takes over the ledger and spots two years of odd refunds.
near: Mandatory vacation; Separation of duties; Operational control
myth: It is only for career growth.
truth: It also exposes fraud and removes reliance on one person.
up: NIST CSF 2.0: Protect
src: pentest 1.5

## Mandatory vacation | control | P1.5 S5.1 C3.2
is: Requires staff in sensitive roles to take time off so that others can review their work.
seen: While the finance lead is away for a week, a colleague finds hidden payments.
near: Job rotation; Operational control
myth: It is only a wellness perk.
truth: The absence is the control, because hidden schemes often need daily upkeep.
up: NIST CSF 2.0: Protect
src: pentest 1.5

## Time-of-day restriction | control | P1.5 S4.6
is: Allows access only during set hours.
seen: A teller's account stops working at 7 pm.
near: Operational control
myth: It proves who is logging in.
truth: It limits when. It still needs authentication to know who.
src: secplus 4.6; pentest 1.5

## Risk owner | concept | C2.1 S5.2
is: The person accountable for one specific risk and its treatment.
seen: The register lists the sales director next to the outdated ordering system.
near: Data owner
myth: The security team owns every risk.
truth: The business side that benefits from the activity usually owns it.
up: NIST CSF 2.0: Govern
src: cc 2.1; secplus 5.2

## Data controller | concept | S5.4 S5.1
is: The party that decides why and how personal data is used.
seen: A clinic chooses what patient details to collect and why.
near: Data processor; Data owner
myth: It is whoever stores the data.
truth: Storage can be outsourced. The one who decides stays responsible.
src: secplus 5.1

## Data processor | concept | S5.4 S5.1
is: A party that handles personal data on someone else's instructions.
seen: A payroll company runs salaries using a client's staff list.
near: Data controller; Data custodian
myth: It may use the data for its own goals.
truth: It acts only on the controller's instructions.
src: secplus 5.1

## Data subject | concept | S5.4
is: The person whom personal data is about.
seen: A shopper asks what a store knows about their purchases.
myth: It means the topic of a file.
truth: It is always a person, and that person has rights.
src: secplus 5.4

## Right to be forgotten | concept | S5.4
is: A person's right to ask that their personal data be erased.
seen: A former customer writes in and asks for their account history to be deleted.
near: Data retention
myth: Every request must be granted at once.
truth: Legal duties to keep some records can come first.
src: secplus 5.4

## Single point of failure | concept | C2.2 S3.4
is: One part whose failure stops the whole service.
seen: The office has two servers but one internet line, and the line goes down.
myth: Only hardware can be one.
truth: A supplier or the one person who knows the system can be one too.
src: cc 2.2; secplus 4.7

## Maximum tolerable downtime | concept | C2.2 S5.2
is: The longest outage the business can survive before serious harm.
seen: Leadership says the clinic cannot operate past 8 hours without records.
near: RTO
myth: IT picks it based on how fast it can restore.
truth: The business sets it, and the recovery time target must fit inside it.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Mean time between failures | concept | C2.2 S5.2
is: The average running time between breakdowns. It measures reliability.
seen: A disk model runs about 90,000 hours before it needs repair.
near: Mean time to repair
myth: A high number means repairs are quick.
truth: It says how rarely things break, not how fast they are fixed.
src: cc 2.2; secplus 5.2

## Mean time to repair | concept | C2.2 S5.2
is: The average time to fix a failed part and return it to service.
seen: Replacing a failed switch usually takes the team 45 minutes.
near: Mean time between failures; RTO; Mean time to respond
myth: It is a target set by leadership.
truth: It is measured from history. The target is the recovery time objective.
up: NIST CSF 2.0: Recover
src: cc 2.2; secplus 5.2

## Full backup | process | C2.2 S3.4
is: Copies everything every time.
seen: Restoring needs only one tape set, though the job ran all night.
near: Differential backup; Incremental backup
myth: It is always the best nightly choice.
truth: It restores simply but takes the most time and space.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Incremental backup | process | C2.2 S3.4
is: Copies only what changed since the last backup of any kind.
seen: Nightly jobs finish in minutes, but Friday's restore needs Sunday's set and every night since.
near: Differential backup; Full backup
myth: It restores the fastest.
truth: It is the fastest to make. Restoring needs the whole chain.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Differential backup | process | C2.2 S3.4
is: Copies everything that changed since the last full backup.
seen: Each night's job grows, but a restore needs only two sets.
near: Incremental backup; Full backup
myth: It resets after every run.
truth: It keeps growing until the next full backup.
up: NIST CSF 2.0: Protect
src: cc 2.2

## 3-2-1 rule | process | C2.2 S3.4
is: Keep three copies, on two kinds of media, with one off site.
seen: Files live on a server, a local drive and a cloud vault in another region.
near: Offline backup
myth: Three copies in one room is enough.
truth: One fire or one ransomware run can reach everything in one place.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Cold site | concept | C2.2 S3.4
is: A backup location with space and power but no working equipment.
seen: After the fire, the team drives servers to an empty leased hall.
near: Warm site; Hot site
myth: It can take over within an hour.
truth: Recovery takes days or longer, which is why it is cheap.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Warm site | concept | C2.2 S3.4
is: A backup location with equipment ready, where data still has to be brought up to date.
seen: Servers are racked and waiting, but last night's data must be loaded first.
near: Cold site; Hot site
myth: It runs in sync with the main site.
truth: A fully synced copy is a hot site.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Snapshot | concept | S3.4 Y3.3
is: A picture of a system or its data at one moment.
seen: Before a risky update, an admin saves the state of the virtual machine.
near: Replication
myth: It replaces backups.
truth: It often sits on the same storage, so one failure can take both.
src: secplus 3.4; cysa 3.3

## Replication | process | S3.4 C2.2
is: Keeps copying data to another system so that it stays current.
seen: A database in a second city receives every change within seconds.
near: Snapshot
myth: It protects against deletions.
truth: It copies mistakes and encryption too. Backups let you go back in time.
src: cc 2.2; secplus 3.4

## Blame-free reporting | concept | C2.3 S5.6
is: A culture in which people can report their own mistakes without fear.
seen: Someone clicks a bad link and calls the help desk within a minute.
near: Security culture
myth: It lets careless people off the hook.
truth: It buys time. Early reports shrink incidents, and fear hides them.
src: cc 2.3

## Whaling | attack | C2.3 S2.2 P4.8
is: Phishing aimed at top executives.
seen: The chief financial officer gets a tailored message about a secret merger payment.
near: Spear phishing; Phishing; Business email compromise
myth: It is any large phishing campaign.
truth: Size is not the point. The target is.
up: MITRE ATT&CK: Initial Access
src: cc 2.3; secplus 2.2

## Quishing | attack | C2.3 S2.2
is: Phishing that hides its link in a QR code.
seen: A sticker on a parking meter leads to a fake payment page.
near: Phishing
myth: A code printed on paper is safe.
truth: Anyone can print a sticker. Check the address before entering anything.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Baiting | attack | C2.3 S2.2
is: Leaves something tempting so that the victim does the work.
seen: A free movie download turns out to carry malware.
near: USB drop; Trojan
myth: It always involves conversation.
truth: There is no need to talk to anyone. Curiosity does it.
src: cc 2.3

## Piggybacking | attack | C2.3 C5.5 S2.2 P3.3
is: Getting through a secure door because an employee knowingly lets you in.
seen: A worker holds the door for someone who says they forgot their badge.
near: Tailgating
myth: It is the same as tailgating.
truth: In tailgating nobody notices or agrees. Here someone helps.
src: cc 2.3

## Key control indicator | concept | C2.4
is: Shows whether one control works as it should.
seen: A chart tracks that 97 percent of laptops run the endpoint agent.
near: Key performance indicator; Key risk indicator
myth: It measures business growth.
truth: It answers one question: is this safeguard operating?
up: NIST CSF 2.0: Govern
src: cc 2.4

## Executive scorecard | concept | C2.4 Y4.1
is: A short summary that ties security to business goals for leaders.
seen: One page shows green, amber and red against four company goals.
near: Security dashboard; Executive summary
myth: It should list every alert.
truth: Leaders need trends and decisions. Live alerts belong on an analyst's screen.
up: NIST CSF 2.0: Govern
src: cc 2.4

## Model drift | concept | C2.2 C2.4 Y1.6
is: An AI model getting less accurate as the real world changes.
seen: A fraud model trained two years ago starts missing new scams.
near: Model poisoning
myth: It only happens after an attack.
truth: It happens by itself, so models need monitoring and a fallback.
src: cc 2.5
