# CySA+ terms from the Domain 1 to 4 reviewer
## Rapid log summary | process | Y1.6
is: Generative AI condenses large logs and cases, so an analyst can start from a short overview.
seen: Six hours of events become one paragraph, and the analyst opens the raw lines behind it.
near: AI-assisted triage
myth: Once there is an overview, the raw events can be deleted.
truth: The overview can be wrong, so the original events stay as the evidence.
src: cysa 1.6

## AI output validation | process | Y1.6
is: Checking what a model says against trusted data before acting on it.
seen: The assistant names a bad address. The analyst looks it up in the firewall records first.
near: Human in the loop; Automation bias
myth: A confident answer has already been checked.
truth: Models sound equally sure when they are right and when they are wrong.
src: cysa 1.6

## Approved AI tool list | control | Y1.6
is: Defines which AI tools may be used and what data may go into them.
seen: Staff find one permitted chatbot on the intranet, with a note that customer records are off limits.
near: Acceptable use policy; Guard rails
myth: Any chatbot is fine if the account is private.
truth: Data typed into an outside service may be stored or exposed, whoever owns the account.
src: cysa 1.6

## Operational intelligence | concept | Y1.4
is: Threat information about campaigns and actor intent, for the people planning defenses.
seen: A briefing says one group plans to hit regional banks this quarter with fake invoices.
near: Strategic intelligence; Tactical intelligence
myth: It is a list of bad addresses to block.
truth: Lists of indicators are tactical. This level explains who is coming and what they want.
src: cysa 1.4

## TTPs | concept | Y1.4 Y3.1
is: The goals, methods and specific behaviors of an attacker.
seen: Two break-ins share no files or addresses, yet both start with the same lure and the same admin tool.
near: Tactic; Technique; Attacker procedure
myth: They change as often as file hashes do.
truth: Habits are slow and costly to change, which is why they make strong detections.
src: cysa 1.4; cysa 3.1

## Intelligence-driven hunt | process | Y1.4
is: A search that uses new indicators, advisories or actor behavior as the starting point.
seen: A government advisory lands at 9 a.m. By 10 the team is searching last month's records for the same signs.
near: Threat hunting; Hunt hypothesis
myth: It only starts after an alert.
truth: An outside report is enough to start one. No alert has to fire.
src: cysa 1.4

## Event correlation | process | Y1.3
is: Linking events from different sources into one picture of an incident.
seen: A door badge, a VPN sign-in and a file download line up under one user in one minute.
near: SIEM; Log aggregation
myth: Storing all logs in one place is enough.
truth: Storage only gathers them. Someone or something still has to connect them.
src: cysa 1.3

## Reputation service | tool | Y1.3
is: A lookup that checks hashes, URLs and IP addresses against many security engines at once.
seen: Pasting a file's fingerprint shows that 41 of 70 scanners call it harmful.
near: Threat intelligence platform; Sandbox; Threat feed
myth: No match means that the file is safe.
truth: A brand-new threat has no record yet.
src: cysa 1.3

## Email header analysis | process | Y1.3
is: Reading the path, sender and authentication results to find the true origin of a message.
seen: The name says Payroll, but the first server on the route belongs to a stranger overseas.
near: SPF; DKIM; DMARC
myth: The From line proves who sent it.
truth: Anyone can type any From line. The route and the checks tell more.
src: cysa 1.3

## Tool integration | process | Y1.5
is: Connecting the SIEM, EDR, ticketing and vulnerability tools through APIs and webhooks.
seen: Closing a ticket now also releases the laptop from quarantine, with no copying between screens.
near: Orchestration; Single pane of glass; SOAR
myth: Buying every product from one vendor is the only way.
truth: Most products share data through an API, whoever made them.
src: cysa 1.5

## Uncredentialed scan | process | Y2.1
is: Views the system from the outside, like an attacker with no access, so it finds less.
seen: The report lists open ports and versions, but nothing about missing patches inside the server.
near: Credentialed scan; External scan
myth: It gives the full list of missing patches.
truth: Without signing in, it can only guess from what the system shows.
src: cysa 2.1

## Agent-based scanning | process | Y2.1
is: Uses software installed on the host, which works well for remote or roaming devices.
seen: A salesperson's laptop reports its missing updates from a hotel in Cebu.
near: Agentless scanning; EDR
myth: The device must be in the office to be checked.
truth: The installed program reports from wherever the device is online.
src: cysa 2.1

## Active scanning | process | Y2.1
is: Sends probes to targets and studies what comes back.
seen: The tool knocks on every port, and an old label printer freezes.
near: Vulnerability scan; Nmap
myth: It is safe to run on anything.
truth: Fragile devices can crash. Listening quietly is safer for them, but shows less.
src: cysa 2.1

## Internal scan | process | Y2.1
is: Runs from inside the network to find what an insider or a compromised host could reach.
seen: Started from a desk in accounting, the check finds a database that anyone in the building can open.
near: External scan
myth: A strong firewall makes it pointless.
truth: Attackers who get past the edge see what this check sees.
src: cysa 2.1

## External scan | process | Y2.1
is: Runs from the internet to find what is exposed to the public.
seen: A check launched from a cloud server shows a forgotten test site answering on the company's address.
near: Internal scan; Uncredentialed scan
myth: It shows everything that is wrong with the servers.
truth: It shows only the public side.
src: cysa 2.1

## Scan window | process | Y2.1
is: The agreed time for scanning, chosen to limit the impact on business operations.
seen: The hospital allows checks from 1 to 4 a.m. on Sundays only.
near: Maintenance window; Testing window; Scan throttling
myth: Scans are harmless, so any hour will do.
truth: They can slow networks and crash weak systems.
src: cysa 2.1

## Scan throttling | control | Y2.1
is: Slowing a scan down so that it does not overload networks or crash fragile systems.
seen: The team drops the rate to ten probes a second, and the phones stop cutting out.
near: Scan window
myth: A slower scan finds fewer problems.
truth: It runs the same checks and only takes longer.
src: cysa 2.1

## Scan sensitivity | concept | Y2.1
is: How aggressive the scan is and which checks are included.
seen: A setting called "safe checks only" is switched on before the payroll server is tested.
near: Scan throttling
myth: The highest setting is always best.
truth: Aggressive checks can disrupt a live system.
src: cysa 2.1

## Asset discovery | process | Y2.1
is: Finding and listing all hosts, services and applications first, because you cannot scan what you do not know exists.
seen: The first sweep turns up 34 machines that nobody has on a list.
near: Asset inventory; Attack surface management
myth: The purchase records already show everything.
truth: Test servers, personal devices and cloud systems rarely appear there.
src: cysa 2.1

## IAST | process | Y2.1
is: Monitors an app from inside while it is being tested.
seen: A sensor in the test build points to the exact line of code that a tester's request reached.
near: DAST; SAST
myth: It only reads the source code.
truth: It watches the running app from within.
src: cysa 2.1

## Cloud security posture management | tool | Y2.1
is: Checks cloud accounts for misconfigurations and reports them.
seen: A dashboard flags a storage bucket that became public ten minutes ago.
near: CASB; Compliance scanning
myth: The provider corrects a customer's settings.
truth: Settings are the customer's part of the shared responsibility.
src: cysa 2.1

## Container image scanning | process | Y2.1
is: Finds issues in a packaged app before deployment.
seen: The build stops because the base layer holds a library with a known flaw.
near: Software composition analysis; Container
myth: Once it passes, it stays safe.
truth: New flaws are published every day, so images are checked again.
src: cysa 2.1

## Compliance scanning | process | Y2.1
is: Checks systems against a baseline such as CIS Benchmarks or DISA STIGs.
seen: The result reads: 212 settings match the hardening guide, 9 do not.
near: SCAP; Security benchmark; Configuration baseline
myth: A pass means there are no vulnerabilities.
truth: It checks settings against a list. Missing patches need their own check.
src: cysa 2.1

## CPE | framework | Y2.2
is: A standard naming scheme for products and versions, used to match vulnerabilities to software.
seen: The report spells out vendor, product and version in one fixed string, and the scanner looks that string up.
near: CVE; CWE
myth: It is a score for severity.
truth: It only names the product. CVSS gives the score.
src: cysa 2.2

## NVD | framework | Y2.2
is: The U.S. government repository that adds severity scores and affected products to CVE records.
seen: An analyst opens a public page to see which versions a flaw affects.
near: CVE; KEV catalog
myth: It hands out the CVE numbers.
truth: The CVE program assigns those. This database adds detail to them.
src: cysa 2.2

## True positive | concept | Y2.2 Y1.3
is: A real problem that was correctly detected.
seen: The scanner says the server lacks a patch, and a look at the server confirms it.
near: False positive
myth: It means that the system is safe.
truth: It means the tool was right about a problem.
src: cysa 2.2

## True negative | concept | Y2.2
is: A system correctly identified as not vulnerable.
seen: The tool reports nothing on a patched server, and a manual check agrees.
near: False negative
myth: Every clean result is one.
truth: A clean result can also be a miss. Only checking tells them apart.
src: cysa 2.2

## Port state | concept | Y2.2 Y2.1
is: Open, closed or filtered, which shows what a host exposes.
seen: Port 22 answers, port 23 refuses and port 3389 gives silence.
near: Open service port
myth: Filtered means that nothing is there.
truth: Filtered means a firewall is probably blocking the probe.
src: cysa 2.2

## Backported fix | concept | Y2.2
is: A security patch added to an older version, so the version number can be misleading.
seen: The web server still says 2.4.37, but the vendor's notes show the flaw was closed last May.
near: False positive; Banner grabbing
myth: An old version number proves a flaw.
truth: Check the vendor's package notes before you report it.
src: cysa 2.2

## Proof of detection | concept | Y2.2
is: The evidence in a scan report that shows why the scanner raised the finding.
seen: Under the finding, the tool quotes the exact line of the reply it received.
near: Finding validation
myth: It proves that somebody used the flaw.
truth: It shows only what the tool saw.
src: cysa 2.2

## Misconfiguration | concept | Y2.2
is: A weakness from settings, such as unnecessary services, weak permissions or disabled security settings.
seen: A new server went live with its sample pages and its admin panel open to everyone.
near: Default credentials; Public storage bucket; Overly permissive IAM role
myth: Installing updates corrects it.
truth: The software can be fully patched and still set up badly.
src: cysa 2.2

## Weak cryptography | concept | Y2.2
is: Outdated protocols such as SSL and early TLS, weak ciphers or expired certificates.
seen: The mail server still accepts a connection method that was retired years ago.
near: Self-signed certificate; Downgrade attack
myth: Any encryption is good enough.
truth: Old methods can be broken, so they count as findings.
src: cysa 2.2

## Broken access control | attack | Y2.2
is: Weak checks on what a user may see or do, such as insecure direct object references.
seen: Changing 1041 to 1042 in the address opens someone else's invoice.
near: IDOR; Privilege escalation
myth: A login page prevents it.
truth: Login proves who you are. The app must still check what you may open.
src: cysa 2.2

## Insecure deserialization | attack | Y2.2
is: Unsafe handling of serialized data, which can let an attacker run code.
seen: A tampered cookie is turned back into an object, and the server runs what was hidden in it.
near: Command injection; File upload flaw
myth: Encoding the data makes it safe.
truth: Encoding is not protection. The app must not trust data that a user can change.
src: cysa 2.2

## CVSS base metrics | concept | Y2.3
is: The intrinsic qualities of a flaw, such as attack vector, attack complexity and privileges required.
seen: The string AV:N/AC:L/PR:N says: over the network, easy, no account needed.
near: CVSS; CVSS threat metrics; CVSS environmental metrics
myth: They change when an exploit appears.
truth: They describe the flaw itself, so they stay the same.
src: cysa 2.3

## CVSS threat metrics | concept | Y2.3
is: The part of a severity score that reflects exploit availability, called Temporal before version 4.0.
seen: Working attack code is published, and one part of the rating goes up while the rest stays put.
near: CVSS; CVSS base metrics; CVSS environmental metrics; EPSS
myth: They predict the chance of an attack.
truth: They adjust severity. EPSS estimates the chance.
src: cysa 2.3

## CVSS environmental metrics | concept | Y2.3
is: The part of a severity score that reflects the impact in a specific organization.
seen: The same flaw is rated lower on a lab machine than on the payment server.
near: CVSS; CVSS base metrics; CVSS threat metrics
myth: The vendor fills them in for you.
truth: Only you know what the system is worth to you.
src: cysa 2.3

## KEV catalog | framework | Y2.3 Y1.4
is: CISA's list of vulnerabilities that are actively exploited, which usually jump to the top of the queue.
seen: A medium-rated flaw appears on a U.S. government page of real attacks, and the team patches it tonight.
near: EPSS; NVD; Threat feed
myth: It lists every serious flaw.
truth: It lists flaws with proof of use in real attacks.
src: cysa 2.3

## SSVC | framework | Y2.3
is: A decision-tree approach that weighs exploitation status, impact and mission context.
seen: Four questions lead to one of a few answers, such as "track" or "act".
near: CVSS; EPSS
myth: It gives a number from 0 to 10.
truth: It gives a decision, not a score.
src: cysa 2.3

## Business context | concept | Y2.3
is: Asset criticality, data sensitivity and internet exposure, which decide how much a finding matters here.
seen: Two servers share one flaw. The one that takes payments is fixed first.
near: High-value asset; CVSS environmental metrics
myth: The highest score always goes first.
truth: A lower score on a critical, exposed system can matter more.
src: cysa 2.3

## Virtual patching | control | Y2.3
is: Using a WAF or IPS rule to block exploitation until a real patch is installed.
seen: The vendor needs two weeks, so a filter drops the attack string at the edge today.
near: Compensating control; Web application firewall; Intrusion prevention system
myth: It removes the flaw.
truth: The flaw is still there. The rule only buys time.
src: cysa 2.3

## Staged rollout | process | Y2.3
is: Deploying an update in stages after testing it, with a rollback plan ready.
seen: Ten laptops get the update on Monday, a department on Wednesday and everyone on Friday.
near: Patch management; Backout plan; Maintenance window
myth: Everyone should get a patch at the same moment.
truth: A small first group shows problems while they are still small.
src: cysa 2.3

## Degraded functionality | concept | Y2.3 Y4.1
is: The risk that a patch may break an application or a dependency, which delays the fix.
seen: After the test update, the billing screen no longer prints, so the owner asks to wait.
near: Inhibitor to remediation; Business process interruption
myth: It is a reason to never patch.
truth: It is a reason to test, plan and protect the system meanwhile.
src: cysa 2.3

## Business process interruption | concept | Y2.3 Y4.1
is: Patching may require downtime that the business cannot allow.
seen: The factory runs all day and night until June, and the owner refuses a restart.
near: Inhibitor to remediation; Degraded functionality
myth: Security can overrule it alone.
truth: The owner and the business decide, with the risk in front of them.
src: cysa 2.3

## Vulnerability management lifecycle | process | Y2.4 Y2.3
is: Discover assets, scan, analyze and prioritize, report, remediate, verify, then repeat continuously.
seen: The verified results of March become the starting list for April.
near: Patch management; Vulnerability management policy
myth: It ends when the patches are installed.
truth: The fix is verified, and then the cycle starts again.
src: cysa 2.4

## Vulnerability management policy | process | Y2.4
is: Defines scan frequency, scope, roles and remediation timelines.
seen: A two-page document says who scans, how often, and how many days each team has.
near: Vulnerability management lifecycle; Policy; Service level objective for patching
myth: The scanner's settings are enough.
truth: Settings show how. This document shows who must do it and by when.
src: cysa 2.4

## DevSecOps | process | Y2.4
is: Building security testing into the development pipeline, so flaws are found earlier.
seen: Each code change is tested for flaws within minutes, before anyone can release it.
near: SAST; DAST; Software composition analysis
myth: The security team tests at the end.
truth: Testing runs all the way through, and developers see the results first.
src: cysa 2.4

## Approved scanning vendor | concept | Y2.4
is: A company accepted by the card industry to run the quarterly external scans that PCI DSS requires.
seen: Every three months, an outside firm checks the online shop and sends the bank a passing report.
near: External audit; PCI DSS
myth: Any staff member can sign off that scan.
truth: The quarterly external scan must come from a vendor on the official list.
src: cysa 2.4

## Data Privacy Act | framework | Y2.4 Y4.2
is: The Philippine law, RA 10173, that applies to the handling of personal data.
seen: A clinic in Davao names a privacy officer before it opens its online booking page.
near: GDPR; Breach notification; Data privacy officer
myth: It covers only government offices.
truth: It covers businesses as well.
src: cysa 2.4; cysa 3.3

## ATT&CK Navigator | tool | Y3.1
is: A tool to visualize coverage, detections and attacker techniques on the matrix.
seen: Green squares show what the team can detect, and red ones show what it cannot.
near: MITRE ATT&CK; Detection gap
myth: It detects attacks by itself.
truth: It is a map that people color in.
src: cysa 3.1

## Unified Kill Chain | framework | Y3.1
is: Extends the Cyber Kill Chain with more stages and links it to ATT&CK, to cover the full attack path.
seen: The report follows the intruder through 18 phases, including the moves between machines.
near: Cyber Kill Chain; MITRE ATT&CK
myth: It ends once malware is installed.
truth: It also covers movement inside the network and the final goal.
src: cysa 3.1

## Pyramid of Pain | framework | Y3.1 Y1.4
is: Ranks indicators by how hard they are for an attacker to change.
seen: A drawing puts file hashes at the wide bottom and attacker behavior at the narrow top.
near: TTPs; Indicator of compromise
myth: Blocking hashes hurts attackers the most.
truth: A hash changes with one byte. Changing behavior means learning new ways to work.
src: cysa 3.1

## Sub-technique | concept | Y3.1
is: A more specific form of how the goal is achieved, shown by an ID with a dot.
seen: The analyst tags the event T1059.001 and not only T1059, because PowerShell was used.
near: Technique; Tactic
myth: It is a less serious attack.
truth: It is only more precise.
src: cysa 3.1

## Attacker procedure | concept | Y3.1
is: The specific use of a technique by one actor in a real attack.
seen: The group always runs the same renamed copy of one admin tool from the same folder.
near: Technique; TTPs; Runbook
myth: It means the defender's written steps.
truth: In ATT&CK, it describes exactly what the attacker did.
src: cysa 3.1

## Weaponization | attack | Y3.1
is: The stage where the attacker pairs an exploit with a payload, before anything is sent.
seen: On their own machine, someone builds a booby-trapped invoice.
near: Payload delivery
myth: Your logs will show it.
truth: It happens on the attacker's side, so defenders rarely see it.
src: cysa 3.1

## Payload delivery | attack | Y3.1
is: The stage where the malicious file or link reaches the victim.
seen: The invoice lands in 40 mailboxes at 8:05.
near: Weaponization; Phishing
myth: At this point the machine is already controlled.
truth: Nothing has run yet, so blocking it here breaks the chain early.
src: cysa 3.1

## Actions on objectives | attack | Y3.1
is: The last stage of the kill chain, where the attacker does what they came for.
seen: After three quiet weeks, the customer database is copied and the servers are locked.
near: Exfiltration; Ransomware
myth: Every attack ends with stolen data.
truth: The goal can also be damage, money or spying.
src: cysa 3.1

## Detection gap | concept | Y3.1 Y1.4
is: A technique that attackers use and your alerts would miss.
seen: The team maps its alerts to the matrix and finds an empty column under credential access.
near: ATT&CK Navigator; False negative
myth: More alerts always close it.
truth: The right alert closes it. Ten more on a covered technique do not.
src: cysa 3.1

## Security event | concept | Y3.2
is: Any observable occurrence in a system or network.
seen: A user signs in at 8:01.
near: Security incident; Indicator of compromise
myth: Every one needs a response team.
truth: Most are normal. Only those that threaten security policy are incidents.
src: cysa 3.2

## Security incident | concept | Y3.2
is: An event that violates or threatens security policy.
seen: A stranger's sign-in succeeds, and files start to leave.
near: Security event; Breach notification
myth: It is the same as a data breach.
truth: A breach is one kind. Malware caught in time also counts.
src: cysa 3.2

## CSIRT | concept | Y3.2
is: The people responsible for handling incidents, with defined roles.
seen: Within ten minutes the lead, two analysts and a communications person are on one call.
near: Incident commander
myth: It is made up of IT staff only.
truth: Legal, HR and communications often have a seat.
src: cysa 3.2

## Incident commander | concept | Y3.2
is: The person in charge of the response, who sets priorities and assigns the work.
seen: One voice on the call decides that the web shop goes offline now.
near: CSIRT; Single point of contact
myth: They do the technical work themselves.
truth: They direct it, so the analysts can focus.
src: cysa 3.2

## Out-of-band channel | control | Y3.2 Y4.2
is: A secure way to talk in case normal systems are compromised.
seen: The team stops using company chat and moves to a phone bridge agreed in advance.
near: Incident communication plan
myth: Company email is safe during an incident.
truth: The attacker may be reading it.
src: cysa 3.2; cysa 4.2

## Scoping | process | Y3.2
is: Finding all affected systems, accounts and data by using logs and indicators.
seen: One infected laptop leads to a search, which turns up three more and a shared account.
near: Indicator extraction; Containment
myth: The first alert shows the whole incident.
truth: It shows only the part that was noticed.
src: cysa 3.2

## Functional impact | concept | Y3.2
is: The effect of an incident on business services.
seen: No customer has been able to place an order since noon.
near: Information impact; Recoverability
myth: It measures how much data was lost.
truth: That is the information side. This one asks what stopped working.
src: cysa 3.2

## Information impact | concept | Y3.2
is: The effect of an incident on data, such as theft or change.
seen: Everything still runs, but 4,000 patient records were copied.
near: Functional impact; Recoverability
myth: If services are up, there is no harm.
truth: Data can be gone while everything still works.
src: cysa 3.2

## Recoverability | concept | Y3.2
is: The time and effort needed to recover from an incident.
seen: Clean backups are ready, so the team expects to be done by tonight.
near: Functional impact; Information impact; RTO
myth: Every incident can be fully undone.
truth: Data that has leaked cannot be called back.
src: cysa 3.2

## Short-term containment | process | Y3.2
is: Quick steps such as isolating a host, disabling an account or blocking an IP.
seen: Two minutes after the alert, the laptop is cut off from everything but the security console.
near: Long-term containment; Containment; Endpoint isolation
myth: It removes the attacker.
truth: It only stops the spread. Removal comes later.
src: cysa 3.2

## Long-term containment | process | Y3.2
is: Temporary fixes that keep systems running while cleanup is prepared.
seen: The server stays up behind a strict rule until its replacement is ready on Friday.
near: Short-term containment; Containment; Compensating control
myth: It is the final solution.
truth: It holds the line until the cause is removed.
src: cysa 3.2

## Reimaging | process | Y3.2
is: Rebuilding a compromised system from a clean copy instead of repairing it.
seen: The laptop is wiped and comes back with the company's standard setup in an hour.
near: Eradication; Recovery
myth: Deleting the one bad file does the same.
truth: A hidden way back in may remain. A rebuild clears it.
src: cysa 3.2

## After-action report | process | Y3.2 Y4.2
is: A written record of the timeline, root cause, impact and recommended changes.
seen: A week after the outage, a six-page document ends with five tasks, each with a name and a date.
near: Lessons learned; Final incident report
myth: The review meeting makes it unnecessary.
truth: People forget what was said. The document keeps the changes on track.
src: cysa 3.2

## Functional escalation | process | Y3.3
is: Moves an incident to a team with the right skills.
seen: The help desk hands a strange memory dump to the malware analysts.
near: Hierarchical escalation; Escalation
myth: It means telling the boss.
truth: It goes sideways to skill, not up to authority.
src: cysa 3.3

## Hierarchical escalation | process | Y3.3
is: Moves an incident to higher management, for a decision or more resources.
seen: The analyst's manager calls the director, because the shop may have to close for a day.
near: Functional escalation; Escalation
myth: Managers will solve the technical problem.
truth: They bring decisions, money and authority.
src: cysa 3.3

## Forensic image | process | Y3.3
is: A bit-for-bit copy of a drive, so the work is done on the copy and the original is not changed.
seen: The seized disk goes into a safe, and the analyst opens an exact duplicate.
near: Evidence acquisition; Write blocker; Snapshot
myth: Copying the visible files is the same.
truth: An ordinary copy leaves out deleted files and empty space, where evidence hides.
src: cysa 3.3

## Write blocker | tool | Y3.3
is: Lets an examiner read a drive while making sure that the original is not changed.
seen: A small box sits between the suspect's disk and the examiner's computer.
near: Forensic image
myth: Being careful is enough.
truth: Just connecting a disk can change it. The computer writes without asking.
src: cysa 3.3

## Evidence hashing | process | Y3.3
is: Calculating a hash of evidence before and after, to prove it was not altered.
seen: The fingerprint taken on site matches the one taken in court.
near: Hashing; Chain of custody; File integrity monitoring
myth: It keeps the evidence secret.
truth: It shows change. It hides nothing.
src: cysa 3.3

## Memory acquisition | process | Y3.3
is: Capturing RAM to find running malware, network connections and credentials.
seen: Before anyone touches the power button, 16 GB is saved to an outside drive.
near: Order of volatility; Evidence acquisition
myth: It can wait until after a restart.
truth: A restart wipes it.
src: cysa 3.3

## Timeline analysis | process | Y3.3
is: Ordering events from logs, files and artifacts to reconstruct what the attacker did.
seen: Three sources, sorted by the clock, show the email, then the macro, then the new account.
near: Incident timeline; Event correlation
myth: One good log is enough.
truth: Each source misses something that another one caught.
src: cysa 3.3

## Endpoint isolation | process | Y3.3
is: Using EDR to cut a host off from the network while the security team can still reach it.
seen: One click, and the laptop can talk to nothing but the security console.
near: Containment; Short-term containment; Isolation
myth: It turns the computer off.
truth: It stays on, so memory and evidence survive.
src: cysa 3.3

## DNS sinkhole | control | Y3.3
is: Answers lookups for malicious domains with a safe address, so infected machines reveal themselves.
seen: Twelve PCs ask for the attacker's server and reach a harmless one that notes their names.
near: DNS filtering; DNS poisoning; Honeypot
myth: It removes the malware.
truth: It cuts the connection and shows who is infected.
src: cysa 3.3

## Session revocation | control | Y3.3
is: Ending active sessions and tokens, so a stolen sign-in stops working.
seen: The password was changed an hour ago, yet the intruder stayed in until every device was signed out.
near: Account lockout; Token manipulation
myth: A new password ends every open session.
truth: Many apps keep an old session open until it is ended.
src: cysa 3.3

## Static malware analysis | process | Y3.3
is: Examines a file without running it.
seen: The analyst pulls readable text and a web address out of a suspicious program.
near: Dynamic malware analysis; SAST
myth: It shows everything the file will do.
truth: Packed or scrambled code can hide that. Running it safely shows more.
src: cysa 3.3

## Dynamic malware analysis | process | Y3.3
is: Runs a file in a sandbox to observe its behavior.
seen: In a locked-down test machine, the file adds a startup entry and calls a server.
near: Static malware analysis; Sandbox; DAST
myth: Any spare office PC will do.
truth: It must be isolated, or the malware can spread.
src: cysa 3.3

## Indicator extraction | process | Y3.3
is: Collecting hashes, IP addresses, domains and behaviors to search across the environment and share.
seen: From one bad file come a hash and two domains, and a search finds them on five more PCs.
near: Scoping; Indicator of compromise
myth: Only the first machine needs a check.
truth: The same signs often appear elsewhere.
src: cysa 3.3

## Five whys | process | Y3.3
is: Asking why again and again until the underlying reason for an incident appears.
seen: The site fell to an old flaw. It was not patched, because it was not scanned, because it was on no list.
near: Root cause analysis
myth: The first answer is the cause.
truth: The first answer is usually a symptom.
src: cysa 3.3

## Prioritized action plan | process | Y4.1
is: A clear list of what to fix first, who is responsible and by when.
seen: The top line reads: VPN update, network team, Friday.
near: Remediation tracking; Vulnerability report
myth: The full scan export does the same job.
truth: An export lists everything. This tells people where to start.
src: cysa 4.1

## Vulnerability report | concept | Y4.1
is: Findings with severity and affected assets, evidence, recommended actions, owners and due dates.
seen: Each entry names the server, the proof, the fix and the person who will do it.
near: Prioritized action plan; Technical findings; Security dashboard
myth: One version fits every reader.
truth: Executives, technical teams and auditors each need something different.
src: cysa 4.1

## Vulnerability age | concept | Y4.1
is: How long a finding has stayed open.
seen: The chart shows that nine critical flaws have been waiting for more than 90 days.
near: Mean time to remediate; Dwell time
myth: Old findings are less dangerous.
truth: The longer a flaw is known, the more attackers have tools for it.
src: cysa 4.1

## Mean time to remediate | concept | Y4.1
is: The average time from finding a vulnerability to fixing it.
seen: In May a fix took 21 days on average. In June it took 12.
near: Vulnerability age; Mean time to respond; Mean time to repair
myth: It counts how many flaws were fixed.
truth: It measures speed, not number.
src: cysa 4.1

## Scan coverage | concept | Y4.1 Y2.2
is: The share of known assets that were actually scanned.
seen: The report looks perfect until someone asks about the 200 laptops that were never checked.
near: Service level compliance; Asset inventory
myth: Few findings always mean good security.
truth: They can also mean that little was checked.
src: cysa 4.1

## Recurrence rate | concept | Y4.1
is: How often a fixed vulnerability comes back.
seen: The same flaw returns every month, because the old image is used to build new servers.
near: Remediation validation; Mean time to remediate
myth: A returning flaw means the scanner is broken.
truth: It usually means the cause was never fixed.
src: cysa 4.1

## Service level compliance | concept | Y4.1
is: The percentage of fixes completed within the agreed time.
seen: 92 of 100 critical fixes met their seven-day target.
near: Service level objective for patching; Service level agreement; Scan coverage
myth: 100% means there are no open flaws.
truth: It means nothing is late. Newer flaws can still be open.
src: cysa 4.1

## Remediation tracking | process | Y4.1
is: Using a ticketing system to assign, track and verify fixes.
seen: A finding cannot be closed until the rescan is attached to it.
near: Ticketing; Prioritized action plan; Remediation validation
myth: A fix is done once the owner says so.
truth: It is done when a rescan confirms it.
src: cysa 4.1

## Escalation trigger | concept | Y4.1
is: A condition that sends an issue higher, such as active exploitation or repeated missed deadlines.
seen: The written rule says: two missed due dates, and the director is told.
near: Escalation; Inhibitor to remediation
myth: Each analyst decides by feeling.
truth: Agreed conditions make it fair and fast.
src: cysa 4.1

## Traffic Light Protocol | framework | Y4.1 Y1.4
is: Labels how widely information can be shared, from RED for named recipients to CLEAR for no restriction.
seen: The report header is marked AMBER, so the analyst does not forward it to a friend at another company.
near: Data classification; Need to know
myth: The color shows how severe the threat is.
truth: The color shows who may see it.
src: cysa 4.1

## Risk acceptance record | process | Y4.1 Y2.4
is: States who accepted a risk, why, what compensating controls exist and when it will be reviewed.
seen: A signed page names the operations head and a date in March.
near: Risk acceptance; Exception; Exemption
myth: A verbal yes from the owner is enough.
truth: Without a record, nobody knows who decided or when to look again.
src: cysa 4.1

## Incident record | concept | Y4.2
is: A case entry that holds the timeline, affected systems, indicators, actions taken and decisions made.
seen: At shift change, the next analyst reads one page and carries on without a call.
near: Ticketing; Incident timeline; Final incident report
myth: It can be written from memory at the end.
truth: Details fade within hours, so it is kept from the start.
src: cysa 4.2

## Incident communication plan | process | Y4.2 Y3.2
is: Defines who must be told, by whom, how and when.
seen: A card on the wall lists legal first, then the regulator, then customers, with a name beside each.
near: Out-of-band channel; Stakeholder communication; Escalation
myth: It can be decided during the incident.
truth: Under pressure, people forget someone or say too much.
src: cysa 4.2

## Initial notification | concept | Y4.2
is: The first short message that an incident has been confirmed.
seen: Three lines go out at 10:20: what is affected, who is leading, and when the next update comes.
near: Incident status update; Breach notification
myth: It should wait until everything is known.
truth: It says what is confirmed and what is still open.
src: cysa 4.2

## Incident status update | concept | Y4.2
is: An ongoing report during an incident that says what changed and what comes next.
seen: Every two hours a note goes out, even when it says "no change".
near: Initial notification; Final incident report; Stakeholder communication
myth: No news means no message.
truth: Silence makes people guess. A short note keeps trust.
src: cysa 4.2

## Final incident report | concept | Y4.2
is: Summary, timeline, root cause, impact, response actions and recommendations with owners.
seen: The closing document tells an outsider the whole story and ends with who will change what.
near: After-action report; Executive summary; Incident status update; Incident record
myth: It should name the person to blame.
truth: It sticks to confirmed facts, labels assumptions and avoids blame.
src: cysa 4.2

## Single point of contact | concept | Y4.2
is: One designated spokesperson, which prevents conflicting messages.
seen: Reporters call five employees, and all five give the same phone number.
near: Incident commander; Incident communication plan; Single point of failure
myth: Any manager may answer the press.
truth: Two voices soon tell two stories.
src: cysa 4.2

## Legal and PR review | process | Y4.2
is: Checking statements about a breach before release.
seen: The draft says "all customers". The lawyer changes it to "about 300 customers", which is confirmed.
near: Breach notification; Single point of contact
myth: It exists to hide the incident.
truth: It keeps statements correct and within the law.
src: cysa 4.2

## Blameless review | process | Y4.2
is: A discussion focused on process and system improvements, ending with action items that have owners and deadlines.
seen: The question in the room is "what let this happen?" and not "who did this?".
near: Lessons learned; Blame-free reporting
myth: It means that nobody has to change anything.
truth: It ends with named tasks and dates.
src: cysa 4.2

## Mean time to contain | concept | Y4.2
is: The average time to stop the spread of an incident.
seen: From alarm to isolated machine took 35 minutes last quarter, down from 90.
near: Mean time to detect; Mean time to respond; Mean time to repair
myth: It ends when systems are back to normal.
truth: It ends when the spread stops. Recovery comes later.
src: cysa 4.2

## Dwell time | concept | Y4.2
is: How long an attacker stays undetected in the environment.
seen: The intruder got in on March 2, and nobody noticed until April 14.
near: Mean time to detect; Vulnerability age
myth: It starts with the first alert.
truth: It starts when the attacker gets in.
src: cysa 4.2

## False positive rate | concept | Y4.2 Y1.5
is: The share of alerts that turn out to be benign.
seen: Of 200 alarms this week, 170 were harmless.
near: False positive; Alert tuning
myth: Zero is the goal at any price.
truth: Rules loosened too far start to miss real attacks.
src: cysa 4.2
