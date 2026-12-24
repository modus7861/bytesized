## Heat map | tool | S4.1
is: A picture of Wi-Fi signal strength across a floor.
seen: A colored floor plan shows strong signal in the parking lot.
near: Site survey
myth: It shows where people stand.
truth: It shows signal, including where it leaks outside.
src: secplus 4.1

## BYOD | concept | S4.1
is: Staff use their own devices for work.
seen: A nurse checks the schedule on a personal phone.
near: COPE; CYOD
myth: The company can wipe the whole phone at will.
truth: Personal data is on it, so work data is usually kept in a separate container.
src: secplus 4.1

## COPE | concept | S4.1
is: The company owns the device and allows personal use.
seen: A work phone may also hold family photos.
near: BYOD; CYOD
myth: Personal use means the employee owns it.
truth: The company owns and controls it.
src: secplus 4.1

## CYOD | concept | S4.1
is: Staff choose from a list of approved devices.
seen: A new hire picks one of three supported phones.
near: BYOD; COPE
myth: Any phone is fine.
truth: The short list keeps support and security manageable.
src: secplus 4.1

## Input validation | control | S4.1 P1.5
is: Checks that data has the expected form before using it.
seen: A quantity field refuses anything that is not a number from 1 to 99.
near: Parameterized query
myth: Checking in the browser is enough.
truth: Browser checks can be bypassed. The server must check too.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Secure cookie | control | S4.1
is: A cookie that is only sent over an encrypted connection.
seen: A session value never appears in traffic on open Wi-Fi.
myth: It encrypts what is stored in the cookie.
truth: It controls how it travels, not how it is stored.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Code signing | control | S4.1
is: A digital signature that shows who published software and that it is unchanged.
seen: A computer warns that an installer comes from an unknown publisher.
near: Digital signature
myth: Signed means safe.
truth: It proves origin and integrity. The publisher can still be careless or hacked.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Fuzzing | process | S4.3 P3.1
is: Feeds random or broken input to a program to see what fails.
seen: A tool sends ten thousand odd files until the viewer crashes.
near: DAST
myth: It reads the source code.
truth: It tests the running program.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Bug bounty | process | S4.3 Y2.4
is: Pays outside researchers who report flaws.
seen: A company rewards a student for finding a login bypass.
near: Responsible disclosure; Penetration testing
myth: Anyone may attack the company in any way.
truth: There are rules on scope and conduct.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 2.4

## Responsible disclosure | process | S4.3 P5.4 Y2.4
is: Reports a flaw privately so it can be fixed before it is made public.
seen: A researcher emails the vendor and agrees to wait 90 days.
near: Bug bounty
myth: It means never publishing.
truth: Details usually come out after a fix or a deadline.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 2.4

## Threat feed | tool | S4.3 Y1.4 Y1.3
is: A stream of fresh data about current threats.
seen: A firewall gets a new list of bad addresses every hour.
near: Threat intelligence platform; Threat intelligence
myth: More of them is always better.
truth: Low-quality data adds false alarms.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 1.3

## ISAC | concept | S4.3 Y1.4 C5.2
is: A group in which one industry shares threat information.
seen: Banks warn each other about a new card skimmer.
near: Threat feed
myth: It is run by hackers for hire.
truth: It is a trusted circle of organizations in the same sector.
up: NIST CSF 2.0: Identify
src: cc 5.2; cysa 1.4

## Dark web | concept | S4.3 Y1.4
is: Sites that need special software and are not found by search engines.
seen: A monitoring service finds company logins for sale.
myth: Everything there is illegal.
truth: Much is, but it is also a source for spotting leaks.
src: secplus 4.3; cysa 1.4

## CWE | framework | S4.3 Y2.2
is: A catalog of types of weaknesses.
seen: A report groups twelve findings under one kind of coding error.
near: CVE
myth: It lists specific flaws in specific products.
truth: That is CVE. This names the kind of mistake.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 2.2

## SCAP | framework | S4.4 Y2.1
is: A set of standards that lets tools check systems in the same way.
seen: Two different scanners read the same policy file and agree.
near: Security benchmark
myth: It is a single scanner.
truth: It is a shared language for scanners and policies.
src: secplus 4.4; cysa 2.1

## Security benchmark | concept | S4.4 S4.1 C5.4
is: A published guide to secure settings for a product.
seen: A team compares its servers with a public checklist and scores 82 percent.
near: Configuration baseline; CIS Controls; SCAP
myth: It fits every company as it is.
truth: Some settings break apps, so test and record the exceptions.
src: cc 5.4; secplus 4.4

## Agentless scanning | process | S4.4 S2.2 Y2.1
is: Checks systems over the network without installing anything on them.
seen: One scanner logs in to 200 servers each night.
near: Credentialed scan
myth: It sees more than installed software.
truth: It misses laptops that are offline during the scan.
up: NIST CSF 2.0: Identify
src: secplus 2.2; cysa 2.1

## SPF | protocol | S4.5 Y1.2 Y1.3
is: Lists which servers may send mail for a domain.
seen: A message fails because the sending server is not on the list.
near: DKIM; DMARC
myth: It checks that the text is unchanged.
truth: That is DKIM. This checks the sending server.
up: NIST CSF 2.0: Protect
src: secplus 4.5; cysa 1.2

## DKIM | protocol | S4.5 Y1.2 Y1.3
is: Signs email so that the receiver can tell it was not changed.
seen: A message altered on the way fails its signature check.
near: SPF; DMARC
myth: It lists allowed servers.
truth: That is SPF. This is a signature.
up: NIST CSF 2.0: Protect
src: secplus 4.5; cysa 1.2

## Email gateway | control | S4.5
is: Checks incoming and outgoing mail for threats.
seen: An attachment is held back before it reaches the inbox.
myth: It makes training unnecessary.
truth: Some messages get through, so people still matter.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## DNS filtering | control | S4.5
is: Blocks access by refusing to resolve bad names.
seen: A malware site never loads, on any app, because its name gets no answer.
near: Web filter
myth: It checks each page.
truth: It works on whole domains. Web filters can judge single pages.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Web filter | control | S4.5
is: Controls which websites people can open.
seen: A blocked page explains that gambling sites are not allowed.
near: DNS filtering; Proxy server
myth: It only exists to stop slacking.
truth: It also blocks malware and phishing sites by reputation.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## File integrity monitoring | control | S4.5 S1.1 C1.4
is: Raises an alert when an important file changes.
seen: An alarm fires when a system file changes outside the maintenance window.
near: Hashing
myth: It prevents the change.
truth: It detects the change. Someone must decide if it was expected.
up: NIST CSF 2.0: Detect
src: cc 1.4; secplus 4.5

## Group Policy | tool | S4.5
is: Pushes settings to many Windows computers at once.
seen: Every PC in the domain gets the same screen lock on Monday.
myth: It works on any operating system.
truth: It is a Windows domain feature.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## SELinux | tool | S4.5
is: Adds strict, centrally set rules to what Linux programs may touch.
seen: A hacked web service still cannot read the home folders.
near: Mandatory access control
myth: It is a separate Linux version.
truth: It is a security layer that adds mandatory access control.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Technical debt | concept | S4.7
is: The future cost of quick fixes.
seen: An undocumented script breaks, and its author left two years ago.
myth: It is money owed to a vendor.
truth: It is rework you will pay for later in time and risk.
src: secplus 4.7

## Ticketing | process | S4.7 Y1.5
is: Tracks each incident or task from start to finish.
seen: An alert opens a case, assigns an owner and records each step.
myth: It only slows analysts down.
truth: It keeps work from getting lost and leaves a record.
src: cysa 1.5

## E-discovery | process | S4.8
is: Finds and hands over electronic records for a legal case.
seen: Lawyers ask for every email about a contract from 2024.
near: Legal hold
myth: It is the same as investigating malware.
truth: It serves the legal process. The search is for relevant records.
src: secplus 4.8

## Evidence acquisition | process | S4.8 Y3.3
is: Collects digital evidence without changing it.
seen: An analyst copies a disk through a write blocker and records its hash.
near: Order of volatility; Chain of custody
myth: Copying the files is enough.
truth: Use a bit-for-bit image, and take short-lived data first.
up: NIST CSF 2.0: Respond
src: secplus 4.8; cysa 3.3

## Memorandum of understanding | concept | S5.3
is: A document that states what parties intend to do together.
seen: Two agencies write down that they plan to share threat data.
near: Memorandum of agreement
myth: It always binds like a contract.
truth: It is usually less formal. A contract sets firm duties.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Memorandum of agreement | concept | S5.3
is: A document that sets out what each party agrees to do.
seen: Two schools record who runs the shared network and who pays.
near: Memorandum of understanding
myth: It is the same as a memorandum of understanding.
truth: This one sets specific responsibilities, not only intent.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Master service agreement | concept | S5.3 P1.1
is: The main contract with general terms for all future work.
seen: A client signs payment, liability and dispute terms once for five years.
near: Statement of work
myth: It lists the targets of one test.
truth: Details of one job go in a statement of work.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Statement of work | concept | S5.3 P1.1
is: The details of one project: tasks, dates, deliverables and price.
seen: A page lists ten IP addresses, two weeks and one report.
near: Master service agreement; Scope
myth: It replaces the main contract.
truth: It sits under the main contract and covers one job.
up: NIST CSF 2.0: Govern
src: secplus 5.3; pentest 1.1

## Business partners agreement | concept | S5.3
is: Sets how partners share duties, profits and losses.
seen: Two firms agree to split income from a joint product.
myth: It is a non-disclosure agreement.
truth: It covers the partnership itself. Secrecy is a separate document.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Conflict of interest | concept | S5.3 C1.5
is: A personal tie that could bias a decision.
seen: The person who picks the vendor is married to its owner.
myth: It is only a problem if someone cheats.
truth: It must be disclosed even if the choice is fair.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Security questionnaire | process | S5.3
is: Questions that a vendor answers about its security.
seen: A supplier fills in 80 answers about encryption and staff checks.
near: Vendor assessment
myth: The answers are proof.
truth: They are claims. Ask for evidence for the ones that matter.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Exemption | concept | Y2.4 S5.2 S4.3
is: A formal release from a requirement.
seen: A lab device is officially excused from the encryption rule.
near: Exception
myth: It is a quick way to skip a rule.
truth: It is approved and recorded, with a reason.
src: secplus 5.2

## Known environment | concept | S5.5 P1.1 C5.5
is: A test in which the tester gets full details, also called white box.
seen: The tester starts with source code and network maps.
near: Partially known environment; Unknown environment
myth: It is cheating.
truth: It finds more in less time. It does not imitate an outsider.
src: secplus 5.5; pentest 1.1

## Unknown environment | concept | S5.5 P1.1 C5.5
is: A test in which the tester starts with no inside information, also called black box.
seen: The tester gets only a company name.
near: Known environment; Partially known environment
myth: It finds the most flaws.
truth: It is realistic, but time goes into recon and things get missed.
src: secplus 5.5; pentest 1.1

## Partially known environment | concept | S5.5 P1.1
is: A test in which the tester gets some information, also called gray box.
seen: The tester receives a normal user's login and nothing else.
near: Known environment; Unknown environment
myth: It is the least useful kind.
truth: It balances realism with depth.
src: secplus 5.5

## Active reconnaissance | process | S5.5 P2.1 P2.2
is: Gathers information by touching the target, so it can be noticed.
seen: A port scan shows up in the firewall's records.
near: Passive reconnaissance; Service enumeration
myth: It is the same as attacking.
truth: It only collects information, but it still needs permission.
up: MITRE ATT&CK: Reconnaissance
src: rc 2.2

## Situational awareness | concept | S5.6
is: Noticing what does not fit around you.
seen: Someone spots a stranger without a badge near the copy room.
myth: It is only for guards.
truth: Everyone in the building can notice.
src: secplus 5.6

## Operational security | concept | S5.6
is: Protects small details that an attacker could piece together.
seen: A photo on social media shows a badge and a whiteboard.
myth: Only secret documents matter.
truth: Harmless details add up.
src: secplus 5.6

## Indicator of attack | concept | Y1.2 S2.4
is: A sign of what an attacker is doing right now.
seen: A word processor starts a command shell that lists all admins.
near: Indicator of compromise
myth: It is a file hash from a past breach.
truth: That is an indicator of compromise. This one is about behavior.
up: NIST CSF 2.0: Detect
src: cysa 1.2

## Normal baseline | concept | Y1.2 S4.1
is: The usual pattern that you compare against.
seen: The server normally sends 2 GB a day, and today it sent 90.
near: Configuration baseline
myth: It is set once and kept.
truth: Normal changes, so it needs updating.
up: NIST CSF 2.0: Detect
src: secplus 4.1; cysa 1.2

## DNS tunneling | attack | Y1.2 P5.3
is: Hides data or commands inside DNS lookups.
seen: One laptop looks up thousands of long, random-looking names under one domain.
near: Domain generation algorithm; Covert channel; DNS poisoning; Beaconing
myth: DNS is too simple to carry data.
truth: Names and text records can carry it past many firewalls.
up: MITRE ATT&CK: Command and Control
src: cysa 1.2

## Domain generation algorithm | attack | Y1.2
is: Creates random-looking domain names in high volume, so malware can find its controller.
seen: A PC tries 300 nonsense names a day, and nearly all fail.
near: DNS tunneling; Command and control
myth: Blocking one name stops it.
truth: Tomorrow's names are different. Look for the pattern.
up: MITRE ATT&CK: Command and Control
src: cysa 1.2

## Rogue device | concept | Y1.2 S4.1
is: Unauthorized equipment on the network.
seen: An unknown access point appears under a meeting room table.
near: Evil twin; Shadow IT
myth: It is always an attacker's.
truth: Staff plug things in too. It still needs to go.
src: cysa 1.2

## Process anomaly | concept | Y1.2
is: An unknown program, one with an unexpected parent, or one running from a temp folder.
seen: A spreadsheet app launches PowerShell from a temp folder.
near: Indicator of attack; Living off the land; Persistence
myth: The antivirus would have caught it.
truth: Each part is legitimate. The combination is not.
src: cysa 1.2

## Defense evasion | attack | Y1.2 Y3.1
is: Disabled antivirus or EDR, cleared logs or tampered security settings.
seen: The endpoint agent stops minutes before files start changing.
near: Missing logs; Artifact cleanup
myth: A stopped agent is only a glitch.
truth: Treat it as a lead until it is explained. In 2026, ATT&CK split this tactic into Stealth and Defense Impairment.
up: MITRE ATT&CK: Stealth; Defense Impairment
src: cysa 1.2

## Cloud audit log | tool | Y1.1 S4.9
is: Records who did what in a cloud account.
seen: A log shows that a new admin key was created at 4 am.
near: Endpoint log
myth: It shows the content of files.
truth: It records actions on the account, not the data itself.
src: cysa 1.1

## Zeek | tool | Y1.3
is: A network analysis framework that produces rich logs of network activity.
seen: An analyst looks up every certificate a host saw last week.
near: Suricata; Wireshark; NetFlow
myth: It blocks attacks.
truth: It records and describes. Blocking is an IPS's job.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Suricata | tool | Y1.3
is: A signature-based IDS/IPS engine for network traffic, like Snort.
seen: A rule fires when traffic matches a known exploit.
near: Zeek; Intrusion detection system; Intrusion prevention system
myth: It finds brand-new attacks best.
truth: Signatures match known patterns. New attacks need other methods.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## tcpdump | tool | Y1.3 P2.4
is: Captures packets from the command line.
seen: On a server with no desktop, an analyst records traffic on port 53.
near: Wireshark; Packet capture
myth: It is a graphical tool.
truth: That is Wireshark, which can open its files.
src: cysa 1.3

## Threat intelligence platform | tool | Y1.3 Y1.4
is: Aggregates and enriches threat feeds, then matches the indicators against your environment.
seen: A dashboard shows that a listed address appeared in your logs yesterday.
near: Threat feed; SIEM
myth: It is a news site.
truth: Its value is matching outside data with your own.
src: cysa 1.3

## UEBA | tool | Y1.3 S4.5
is: Learns how users and devices normally act and flags changes.
seen: An accountant's account starts reading engineering files at night.
near: SIEM; Anomaly-based detection
myth: It uses a list of known attacks.
truth: It compares against normal behavior, so it can catch the unknown.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## XDR | tool | Y1.3 S4.5 C5.2
is: Detects and responds across endpoints, email, identity and cloud together.
seen: One case joins a phishing email, a login and a strange process.
near: EDR; SIEM
myth: It is another word for antivirus.
truth: It extends endpoint detection to other sources.
up: NIST CSF 2.0: Detect
src: cc 5.2; secplus 4.5; cysa 1.3

## Network detection and response | tool | Y1.3
is: Analyzes network traffic to detect threats that bypass the endpoint.
seen: A printer with no agent is caught talking to a strange server.
near: EDR; Intrusion detection system
myth: It needs software on every device.
truth: It watches the traffic, so it covers devices that cannot run an agent.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Regular expression | tool | Y1.3 P2.3
is: A pattern for finding text.
seen: One line finds every IP address in a huge log.
myth: It understands meaning.
truth: It matches shape only, so test it on real data.
src: cysa 1.3

## Signature-based detection | concept | Y1.3 S4.5
is: Looks for known patterns of attack.
seen: A tool names the exact malware family in a file.
near: Anomaly-based detection
myth: It catches new attacks.
truth: It misses anything it has no pattern for.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Anomaly-based detection | concept | Y1.3 S4.5
is: Flags what differs from normal.
seen: An alert says a login pattern has never been seen before.
near: Signature-based detection; UEBA
myth: It has fewer false alarms.
truth: It can catch the unknown, at the price of more false alarms.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## STIX | protocol | Y1.4 C5.2
is: A common format for describing threat information.
seen: Two companies' tools read the same description of a campaign.
near: TAXII
myth: It moves the data.
truth: That is TAXII. This is the language.
src: cc 5.2; cysa 1.4

## TAXII | protocol | Y1.4 C5.2
is: The way threat information is moved between systems.
seen: A server delivers new indicators to subscribers every hour.
near: STIX
myth: It describes the threat.
truth: That is STIX. This is the delivery truck.
src: cc 5.2; cysa 1.4

## Strategic intelligence | concept | Y1.4 C5.2
is: Big-picture threat information for leaders.
seen: A briefing explains why attacks on local hospitals are rising.
near: Tactical intelligence
myth: It is a list of bad addresses.
truth: That is tactical. This one supports long-term decisions.
src: cc 5.2; cysa 1.4

## Tactical intelligence | concept | Y1.4 C5.2
is: Technical details that defenders can use at once.
seen: A list of hashes and techniques goes straight into detection rules.
near: Strategic intelligence; Indicator of compromise
myth: It is written for the board.
truth: Leaders need the strategic view.
src: cc 5.2; cysa 1.4

## Confidence level | concept | Y1.4
is: How reliable and credible an intelligence source and its claims are.
seen: A report says an actor was involved, with moderate certainty.
myth: A published claim is a fact.
truth: Rate the source and the evidence before acting.
src: cysa 1.4

## Attack surface management | process | Y1.4 Y2.1
is: Continuously discovering and assessing exposed assets, including shadow IT, that attackers could reach.
seen: A scan finds a forgotten test site from an old campaign.
near: Asset inventory; Vulnerability scan
myth: It is done once a year.
truth: New exposure appears all the time.
up: NIST CSF 2.0: Identify
src: cysa 1.4

## Hunt hypothesis | concept | Y1.4
is: An educated guess, such as "an attacker uses this technique here", that is tested against data.
seen: An analyst asks: if someone used remote tools here, what would the logs show?
near: Threat hunting
myth: A hunt begins with an alert.
truth: It begins with a question. Alerts start investigations.
up: NIST CSF 2.0: Detect
src: cysa 1.4

## Playbook | process | Y1.5 S5.1 Y3.2
is: The response plan for one kind of incident.
seen: The phishing plan says who to call and what to block.
near: Runbook; Incident response plan
myth: It is the same as a runbook.
truth: A runbook gives detailed steps for one task inside the plan.
up: NIST CSF 2.0: Respond
src: secplus 5.1; cysa 1.5; cysa 3.2

## Single pane of glass | concept | Y1.5
is: One consolidated view of data from multiple tools.
seen: An analyst stops switching between six consoles.
near: Security dashboard
myth: It replaces the tools.
truth: It shows them in one place. The tools still do the work.
src: cysa 1.5

## Alert enrichment | process | Y1.5 S4.7
is: Adds context to an alert automatically.
seen: An alert arrives with the asset's owner and the address's reputation.
near: Alert triage; Alert tuning
myth: It closes the alert.
truth: It helps a person decide faster.
src: cysa 1.5

## Model poisoning | attack | Y1.6 C1.1
is: Corrupts the data an AI learns from.
seen: Someone feeds a spam filter thousands of scams marked as safe.
near: Adversarial evasion; AI prompt injection; Model drift
myth: It happens while the model answers questions.
truth: It happens in training. Prompt injection happens in use.
src: cysa 1.6

## Adversarial evasion | attack | Y1.6
is: Inputs designed to make a model classify malicious activity as benign.
seen: A few extra bytes make malware look harmless to a detector.
near: Model poisoning; AI prompt injection
myth: It changes the model.
truth: The model stays the same. The input is crafted.
src: cysa 1.6

## Human in the loop | control | Y1.6 Y1.5 C5.2
is: A person approves important automated decisions.
seen: The tool suggests blocking a payment server, and an analyst says no.
myth: It means automation has failed.
truth: High-impact actions deserve a second look.
src: cysa 1.6

## Deepfake | attack | Y1.6 C2.3
is: Fake audio or video made by AI.
seen: The manager's voice on the phone asks for an urgent transfer.
near: Vishing; Impersonation
myth: A familiar voice is proof.
truth: Call back on a known number.
src: cysa 1.6

## Automation bias | concept | Y1.6
is: Trusting AI output without verification, which slowly weakens an analyst's own judgment.
seen: An analyst closes a case because the summary said it was harmless.
near: AI hallucination
myth: Machines are neutral, so checking wastes time.
truth: Verify against the logs before acting.
src: cysa 1.6

## Explainability | concept | Y1.6
is: Being able to explain why an AI system made a decision, which matters for audits and trust.
seen: An auditor asks why an account was blocked, and the team can show it.
myth: A high accuracy score is enough.
truth: Audits and appeals need reasons.
src: cysa 1.6
