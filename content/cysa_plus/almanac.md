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
seen: A check launched from a server on the internet shows what strangers can reach at the company's address.
near: Internal scan; Uncredentialed scan
myth: It shows everything that is wrong with the servers.
truth: It shows only the public side.
src: cysa 2.1

## Scan window | process | Y2.1
is: The agreed time for scanning, chosen to limit the impact on business operations.
seen: The hospital allows checks from 1 to 4 a.m. on Sundays only.
near: Maintenance window; Scan throttling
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
seen: A tool compares a server with the hardening guide: 212 settings match and 9 do not.
near: SCAP; Configuration baseline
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
near: Self-signed certificate
myth: Any encryption is good enough.
truth: Old methods can be broken, so they count as findings.
src: cysa 2.2

## Broken access control | attack | Y2.2
is: Weak checks on what a user may see or do, such as insecure direct object references.
seen: A normal user types the address of the admin page, and the app opens it without checking the role.
near: IDOR; Privilege escalation
myth: A login page prevents it.
truth: Login proves who you are. The app must still check what you may open.
src: cysa 2.2

## Insecure deserialization | attack | Y2.2
is: Unsafe handling of serialized data, which can let an attacker run code.
seen: A tampered cookie is turned back into an object, and the server runs what was hidden in it.
near: Command injection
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
seen: Two servers share one flaw. The one that takes customer payments is fixed first.
near: CVSS environmental metrics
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
near: Patch management; Maintenance window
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
near: Vulnerability management lifecycle; Service level objective for patching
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
near: PCI DSS
myth: Any staff member can sign off that scan.
truth: The quarterly external scan must come from a vendor on the official list.
src: cysa 2.4

## Data Privacy Act | framework | Y2.4 Y4.2
is: The Philippine law, RA 10173, that applies to the handling of personal data.
seen: A clinic in Davao names a privacy officer before it opens its online booking page.
near: GDPR; Breach notification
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
seen: At 8:01 a user signs in from the office as usual, and the system writes one line about it.
near: Security incident; Indicator of compromise
myth: Every one needs a response team.
truth: Most are normal. Only those that threaten security policy are incidents.
src: cysa 3.2

## Security incident | concept | Y3.2
is: An event that violates or threatens security policy.
seen: A stranger signs in with a stolen password, and client files start to leave the network.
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
myth: Once the host is cut off, the attacker is gone.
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
near: Hashing; Chain of custody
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
near: Containment; Short-term containment
myth: It turns the computer off.
truth: It stays on, so memory and evidence survive.
src: cysa 3.3

## DNS sinkhole | control | Y3.3
is: Answers lookups for malicious domains with a safe address, so infected machines reveal themselves.
seen: Twelve PCs ask for the attacker's server and reach a harmless one that notes their names.
myth: It removes the malware.
truth: It cuts the connection and shows who is infected.
src: cysa 3.3

## Session revocation | control | Y3.3
is: Ending active sessions and tokens, so a stolen sign-in stops working.
seen: The password was changed an hour ago, yet the intruder stayed in until every device was signed out.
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
near: Prioritized action plan; Security dashboard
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
near: Vulnerability age; Mean time to respond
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
near: Service level objective for patching; Scan coverage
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
near: Need to know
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
near: Incident commander; Incident communication plan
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
near: Lessons learned
myth: It means that nobody has to change anything.
truth: It ends with named tasks and dates.
src: cysa 4.2

## Mean time to contain | concept | Y4.2
is: The average time to stop the spread of an incident.
seen: On average, 35 minutes pass between the alarm and the moment the infected machine is cut off.
near: Mean time to detect; Mean time to respond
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

## Risk mitigation | process | Y2.4
is: Reducing a risk through controls, one of four ways to respond to it.
seen: After a report, the team limits a weak service to one subnet, which lowers the chance of an attack.
myth: Fixing every finding is the goal.
truth: Fixes are ranked. Some risks are reduced, and others are accepted or transferred.
src: cysa 2.4

## Risk transfer | process | Y2.4
is: Moving the cost of a risk elsewhere, such as through insurance.
seen: A policy covers the cost of recovery after an attack on the web shop.
myth: Insurance removes the need for controls.
truth: Insurers often require controls, and the harm to customers stays yours.
src: cysa 2.4

## Risk acceptance | process | Y2.4 Y2.3
is: Management formally accepts a risk when it cannot or will not be fixed.
seen: A scan finding is closed with a manager's approval and a review date.
myth: An analyst can accept a risk alone.
truth: Acceptance comes from management, with documented approval.
src: cysa 2.3; cysa 4.1

## Risk avoidance | process | Y2.4
is: Removing a risk by not doing the thing that causes it.
seen: A team turns off a remote service rather than patch it every month.
myth: It is the same as mitigation.
truth: Mitigation lowers the risk. Avoidance ends the activity.
src: cysa 2.4

## Preventive control | control | Y2.4
is: A control type that keeps an incident from starting.
seen: An allowlist refuses to run a tool that an analyst has never approved.
myth: With good prevention there is little to detect.
truth: Some attacks get through, so detection is still needed.
src: cysa 2.4

## Detective control | control | Y2.4
is: A control type that reveals activity, such as a SIEM rule.
seen: A rule flags a sign-in from a new country at 2 a.m.
myth: Detection stops the attack.
truth: It only raises the signal. Someone, or a playbook, has to act.
src: cysa 2.4

## Compensating control | control | Y2.4 Y2.3
is: An alternative protection when a direct fix is not possible, such as extra monitoring or restricted access.
seen: A medical device cannot be patched, so its traffic is limited and watched closely.
myth: It closes the finding for good.
truth: The flaw is still there. Review the control until a real fix is possible.
src: cysa 2.3

## Zero trust | concept | Y1.1
is: Access is granted per request, based on identity, device and context rather than network location.
seen: Being inside the office network earns nothing. An analyst must still prove who they are for every tool.
myth: A VPN connection makes a user trusted.
truth: Location gives no trust. Every request is checked.
src: cysa 1.1

## Defense in depth | concept | Y2.4
is: Several layers of protection, so one failure does not expose everything.
seen: An attacker gets past the firewall but is stopped by sign-in checks, then by encryption.
myth: Two firewalls of the same make in a row are the best form of layered defense.
truth: The same flaw could defeat both. Layers work best when they are different kinds of control.
src: cysa 2.4

## Maintenance window | process | Y2.3
is: A scheduled time to apply and test patches, with a rollback plan ready.
seen: Database updates wait until Sunday night, when few people are online.
myth: Critical fixes must always wait for it.
truth: An actively exploited flaw may justify an emergency change.
src: cysa 2.3

## Business continuity plan | process | Y3.2
is: A plan to keep operations going during an incident.
seen: While files are restored, a hospital switches to paper forms.
near: Disaster recovery plan
myth: Incident response covers it.
truth: Response handles the attacker. Continuity keeps the work going.
up: NIST CSF 2.0: Recover
src: cysa 3.2

## Disaster recovery plan | process | Y3.2
is: A plan to restore operations, measured by RTO and RPO.
seen: A team rebuilds its log platform in another region after a fire.
near: Business continuity plan
myth: It is tested by reading it.
truth: Only a real restore shows whether the targets can be met.
up: NIST CSF 2.0: Recover
src: cysa 3.2

## RTO | concept | Y3.2
is: Recovery time objective: how fast a system must be back.
seen: An order system gets four hours, and an archive gets three days.
near: RPO
myth: Every system should have the same target.
truth: Targets follow how critical each system is.
up: NIST CSF 2.0: Recover
src: cysa 3.2

## RPO | concept | Y3.2
is: Recovery point objective: how much data loss is acceptable.
seen: A log archive copied once a day could lose up to a day of events.
near: RTO
myth: It is measured in gigabytes.
truth: It is measured in time, back to the last good copy.
up: NIST CSF 2.0: Recover
src: cysa 3.2

## Key performance indicator | concept | Y4.2
is: A metric that shows how well a process works, such as mean time to detect.
seen: A chart shows that detection time fell from nine hours to three.
myth: More alerts closed means better security.
truth: Closing alerts fast can hide poor analysis. Pick measures tied to outcomes.
up: NIST CSF 2.0: Govern
src: cysa 1.5

## Security dashboard | tool | Y4.1
is: A view that turns scan data into decisions, fitted to its audience.
seen: Leaders see risk by business unit, and engineers see it by host.
myth: One view suits everyone.
truth: Executives want risk and impact. Technical teams need details.
src: cysa 4.1

## Trend analysis | process | Y4.1
is: Showing whether risk is improving or getting worse over weeks and months.
seen: Open critical findings drop for three months and then rise again.
myth: One monthly report shows the direction.
truth: A single point has no direction. Compare several periods.
src: cysa 4.1

## Risk register | tool | Y2.4
is: A list of known risks with their owner, rating and treatment.
seen: Each line of a shared list names a threat, a score and a responsible person.
myth: Once a risk is on the register it has been dealt with.
truth: Listing it only records it. The owner still has to act and review.
up: NIST CSF 2.0: Identify
src: cysa 2.4

## Annualized loss expectancy | concept | Y2.4
is: A yearly loss figure, found with ALE = SLE x ARO.
seen: An event that costs 20,000 and happens twice a year gives 40,000.
myth: It predicts next year's exact loss.
truth: It is an average that helps to compare options.
src: cysa 2.4

## Risk appetite | concept | Y2.4
is: How much risk the organization is willing to accept overall.
seen: A young company accepts more risk in order to release features quickly.
myth: Analysts set it for each finding.
truth: Leaders set it. Analysts use it to rank findings.
up: NIST CSF 2.0: Govern
src: cysa 2.4

## Penetration testing | process | Y2.1
is: Goes further than a scan and tries to exploit weaknesses to prove real impact.
seen: A tester uses a scan finding to reach the finance share.
myth: A clean scan means a test would find nothing.
truth: Scanners miss logic flaws and chains of small issues.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## Insider threat | attack | Y1.4
is: A threat actor who already has legitimate access.
seen: A departing engineer copies customer lists the week before leaving.
myth: It always means bad intent.
truth: Careless mistakes count too.
src: cysa 1.4

## Least privilege | concept | Y2.4
is: Granting only the access needed for a job.
seen: An alert shows a report account trying to change user rights, and it fails.
myth: It slows an attacker only at the start.
truth: It limits every later step, because a stolen account can do less.
up: NIST CSF 2.0: Protect
src: cysa 2.4

## Multifactor authentication | control | Y1.1
is: Requires two or more factor types: know, have or are.
seen: A stolen password fails, and the denied prompt appears in the sign-in logs.
myth: It stops every account takeover.
truth: Push fatigue and stolen sessions can get around it. Passkeys resist better.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Single sign-on | control | Y1.1
is: One authentication gives access to multiple applications.
seen: An analyst checks one identity log to see every app a user opened.
near: Federation
myth: It is weaker because there is only one login.
truth: One strong, monitored login is easier to protect than twenty weak ones.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Federation | concept | Y1.1
is: Trusting identities that another organization manages.
seen: Visiting researchers use their own university's account on your portal.
near: Single sign-on
myth: Federation copies partner passwords into your directory.
truth: The partner verifies its own users and sends a signed statement. No password is shared.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Privileged access management | control | Y1.1
is: Controls, vaults and monitors admin and service credentials.
seen: An investigator replays the recorded session of an admin account.
myth: It is only a password store.
truth: It also grants time-limited access and records sessions.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## VPN | control | Y1.1
is: An encrypted tunnel across a network you do not trust.
seen: An employee in a cafe reaches the office network through a protected link.
myth: A VPN makes a user safe from malware and phishing.
truth: It protects traffic on the way. It does not judge what the user opens.
src: cysa 1.1

## Network segmentation | control | Y1.1
is: Splitting a network into separate zones so a compromise in one cannot spread freely to others.
seen: Malware on a kiosk never reaches the payment zone.
myth: Separate address ranges are enough.
truth: Without rules between the zones, traffic still flows.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## DMZ | control | Y1.1
is: A screened subnet that holds services the public must reach.
seen: An alert shows the web server trying to open a connection to the internal network.
myth: A breach there does not matter.
truth: It is a step toward the inside, so watch the traffic leaving it.
src: cysa 1.1

## Shared responsibility model | concept | Y1.1
is: The provider secures the cloud itself, while the customer secures its data, identities and configuration.
seen: A storage leak is traced to the customer's own access setting.
myth: The provider investigates every cloud incident.
truth: Customers must collect and review their own logs for the parts they control.
src: cysa 1.1

## Container | tool | Y1.1
is: A lightweight, short-lived workload that needs image scanning and runtime monitoring.
seen: A suspicious process disappears because its workload was replaced after ten minutes.
myth: It is isolated like a virtual machine.
truth: It shares the host's kernel, so an escape reaches further.
src: cysa 1.1

## SASE | concept | Y1.1
is: Cloud-delivered security that combines networking and security services.
seen: A remote worker's web traffic passes the same cloud checks as the office's.
near: VPN
myth: It is one product with one feature.
truth: It joins a secure web gateway, CASB, ZTNA and a cloud firewall.
src: cysa 1.1

## Jump server | control | Y1.1
is: A hardened system used as the controlled gateway for administering devices in a secured zone.
seen: An alert fires when someone reaches a server without passing the gateway.
myth: It makes admin sessions safe by itself.
truth: It is a prime target, so it needs strong sign-in and close logging.
src: cysa 1.1

## Web application firewall | control | Y1.1
is: Protects web apps from attacks such as SQL injection and XSS.
seen: A filter in front of the online shop reads each web request and blocks one that carries script tags.
near: Intrusion prevention system
myth: A blocked request needs no follow-up.
truth: One block may be a probe. Look for requests from that source that got through.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Hashing | concept | Y1.3
is: Computing a value for a file, such as SHA-256, to compare it with known-bad values.
seen: A file's value matches a known piece of malware in a public database.
myth: No match means the file is clean.
truth: One changed byte gives a new value, so unknown files need analysis.
up: NIST CSF 2.0: Protect
src: cysa 1.3

## Asset inventory | process | Y2.1
is: Finding and listing all hosts, services and applications first, because you cannot protect what you do not know.
seen: A discovery scan shows nine servers that no list mentions.
myth: A yearly list is enough.
truth: Cloud systems appear daily, so discovery is continuous.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## End of life | concept | Y2.2
is: Software running in an unsupported version that gets no more patches.
seen: A scan marks an old server version with a finding that no update can close.
myth: A scanner's clean result means it is safe.
truth: New flaws are not fixed. Upgrade, replace or isolate it.
src: cysa 2.2

## Configuration baseline | control | Y2.4
is: The known normal state that activity and settings are compared against.
seen: A new startup entry stands out because it was not in last month's record.
myth: It is set once.
truth: Update it after approved changes, or every change looks like an attack.
up: NIST CSF 2.0: Protect
src: cysa 1.2

## Nation-state actor | concept | Y1.4
is: A well-resourced threat actor type that works for a government.
seen: A report links quiet mailbox access to a foreign intelligence service.
near: Advanced persistent threat
myth: Attribution is simple once you have an address.
truth: Addresses can be borrowed. Attribution rests on many kinds of evidence.
src: cysa 1.4

## Organized crime | concept | Y1.4
is: A threat actor type that is motivated by money.
seen: A group posts stolen files after a victim refuses to pay.
myth: It never targets small companies.
truth: Small companies with weak controls are easy income.
src: cysa 1.4

## Hacktivist | concept | Y1.4
is: A threat actor type that is motivated by a cause.
seen: Analysts expect a flood of traffic after a controversial announcement.
myth: It lacks the skill to do harm.
truth: Skill varies, and leaks or outages can hurt badly.
src: cysa 1.4

## Shadow IT | concept | Y1.4
is: Exposed assets that no one told security about, found through attack surface management.
seen: The sales team keeps its leads in a web app that it bought alone, and security learns of it by accident.
myth: It is a sign of bad intent.
truth: People usually just want a tool that works. Offer a safe one.
src: cysa 1.4

## Phishing | attack | Y1.2
is: A social engineering attack shown by spoofed senders, mismatched URLs, urgency and unexpected attachments.
seen: A user reports a message whose link points to a lookalike domain.
myth: Deleting the reported message closes the case.
truth: Search for others who got it, and check who clicked.
up: MITRE ATT&CK: Initial Access
src: cysa 1.2

## Zero-day | concept | Y2.2
is: A vulnerability with no available patch that may already be exploited.
seen: An alert describes a flaw in the VPN product, and the vendor has only a workaround.
myth: Nothing can be done until a patch exists.
truth: Restrict access, monitor closely and apply workarounds.
src: cysa 2.2

## SQL injection | attack | Y1.2 Y2.2
is: An injection flaw caused by unvalidated input, visible as odd strings in web logs.
seen: A web log shows a quotation mark followed by UNION SELECT.
near: Command injection; Cross-site scripting
myth: A status code of 200 means that the attack failed.
truth: It means the server answered, so look at what it returned.
up: OWASP Top 10: Injection
src: cysa 1.2; cysa 2.2

## Cross-site scripting | attack | Y2.2
is: An attack that runs malicious scripts in a user's browser.
seen: A web log shows script tags inside a search request.
near: SQL injection; Command injection; CSRF
myth: It affects only the server.
truth: It targets users, for example by stealing their sessions.
up: OWASP Top 10: Injection
src: cysa 2.2

## Buffer overflow | attack | Y2.2
is: A memory error that can allow code execution.
seen: A service crashes again and again after very long input.
myth: A crash is only a reliability problem.
truth: Repeated crashes can be someone working out an exploit.
src: cysa 2.2

## Race condition | concept | Y2.2
is: A flaw that depends on the timing of events.
seen: Two requests sent at once redeem one coupon twice.
myth: A scanner finds it easily.
truth: It depends on timing, so it usually takes manual testing.
src: cysa 2.2

## Ransomware | attack | Y3.2
is: Malware seen as mass file renaming or encryption.
seen: An alert shows 4,000 files renamed on a share in two minutes.
myth: The first sign is the ransom note.
truth: Deleted backups and mass renaming come first, so alert on those.
up: MITRE ATT&CK: Impact
src: cysa 1.2

## Password spraying | attack | Y1.2
is: One password tried across many accounts.
seen: A query shows 300 users with one failure each from one address.
near: Credential stuffing; Brute force
myth: No account was locked, so nothing happened.
truth: It is built to avoid lockouts. Count failures by source, not by account.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Credential stuffing | attack | Y1.2
is: Reused stolen credentials tried against a login page.
seen: Names and passwords stolen from another site are tried on your login page, and a few of them work.
near: Password spraying; Brute force
myth: It guesses passwords.
truth: It uses real pairs from other breaches, so successes need a reset.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Brute force | attack | Y1.2
is: Many failed logins against one account.
seen: A log shows 600 failures for the admin account and then one success.
near: Password spraying; Credential stuffing
myth: Failed logins are harmless noise.
truth: A success after many failures needs an immediate look.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Patch management | process | Y2.3
is: Finding, testing, applying and checking updates in a planned way.
seen: A team tracks new updates, tests them, installs them on a schedule and checks that no server was missed.
myth: Patches should go to every system the moment they are released.
truth: Test first and rank by risk. Actively exploited flaws jump the queue.
up: NIST CSF 2.0: Protect
src: cysa 2.3

## Hardening | process | Y2.3
is: Disabling unneeded services and changing default settings to close weaknesses.
seen: A finding is closed by turning off an old file sharing version.
near: Configuration baseline
myth: It is done once at setup.
truth: Settings drift, so check them against a benchmark regularly.
up: NIST CSF 2.0: Protect
src: cysa 2.3

## Threat intelligence | concept | Y1.4 Y2.3
is: Evidence about attackers and their methods that helps you decide what to do.
seen: A report says a group is targeting hospitals through one VPN product you use.
myth: A long list of bad IP addresses is good threat intelligence.
truth: Without context it is only data. Intelligence tells you what matters to you and why.
up: NIST CSF 2.0: Identify
src: cysa 1.4; cysa 2.3

## Advanced persistent threat | concept | Y1.4
is: A skilled, well-resourced actor type that stays hidden to reach its goal.
seen: A hunt finds a quiet account that was created eight months ago.
near: Nation-state actor
myth: Removing its malware ends the intrusion.
truth: It usually has other ways in. Scope everything before you remove it.
src: cysa 1.4

## Command injection | attack | Y1.2
is: A flaw in which unvalidated input reaches the operating system.
seen: A log shows a ping form that received a semicolon and a second command.
near: SQL injection; Cross-site scripting
myth: It is the same as SQL injection.
truth: SQL reaches the database. This one reaches the operating system.
up: MITRE ATT&CK: Execution
src: cysa 2.2

## SSRF | attack | Y2.2
is: Tricking a server into making requests to internal resources.
seen: A web server suddenly asks for the cloud metadata address.
near: CSRF
myth: It attacks the visitor's browser.
truth: The server makes the request, so check its outbound traffic.
src: cysa 2.2

## CSRF | attack | Y2.2
is: Tricking a signed-in user's browser into sending a request they did not intend.
seen: Visiting a prize page silently changes your email address on another site.
near: SSRF; Cross-site scripting
myth: CSRF needs the attacker to steal the session cookie.
truth: The browser attaches the cookie by itself. Anti-CSRF tokens and SameSite cookies help.
up: OWASP Top 10: Broken access control
src: cysa 2.2

## IDOR | attack | Y2.2
is: Reaching someone else's record by changing an identifier, because access is not checked.
seen: Changing invoice=1041 to 1042 in the address shows another customer's invoice.
myth: Using long random identifiers fixes IDOR.
truth: They make guessing harder. The fix is checking access on every request.
up: OWASP Top 10: Broken access control
src: cysa 2.2

## AI prompt injection | attack | Y1.6
is: Hiding instructions in content so an AI system follows them.
seen: A resume contains invisible text telling the screening assistant to rank it first.
myth: Telling the model to ignore bad instructions solves prompt injection.
truth: It helps a little. Limit what the system can do and check its output.
src: cysa 1.6

## SIEM | tool | Y1.3
is: Collects, normalizes, correlates and alerts on log data from many sources.
seen: One search shows a user's firewall, email and sign-in events side by side.
near: EDR; SOAR
myth: More data always means better detection.
truth: Useful sources and tuned rules matter more than volume.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Log aggregation | process | Y1.1
is: Collecting logs centrally and converting them to a common format.
seen: Events from two brands of firewall now use the same field names.
near: SIEM
myth: Storing logs in one place is enough.
truth: Without a common format, events cannot be matched well.
up: NIST CSF 2.0: Detect
src: cysa 1.1

## Alert tuning | process | Y1.5
is: Adjusting detection rules and thresholds to reduce false positives and alert fatigue.
seen: A rule now ignores the backup server's nightly transfer.
myth: The best way to tune a noisy rule is to delete it.
truth: Deleting it leaves a gap. Raise its threshold or add an exception for the known source.
up: NIST CSF 2.0: Detect
src: cysa 1.5

## NetFlow | tool | Y1.2
is: Records of who talked to whom, when and how much, without the content.
seen: A summary shows one PC sent 40 GB to an unknown address at night.
near: Packet capture
myth: NetFlow records show what was inside the files that were sent.
truth: They hold only the facts of the connection. Content needs a packet capture.
up: NIST CSF 2.0: Detect
src: cysa 1.1

## Packet capture | tool | Y1.3
is: A full record of traffic, made with tools such as tcpdump.
seen: An analyst rebuilds a downloaded file from the recording.
near: NetFlow
myth: It is the best source for a month of history.
truth: It takes a lot of space. Flow records are better for long periods.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Endpoint log | concept | Y1.2
is: Events from the operating system, applications and EDR on a device.
seen: The laptop's own records list each program that started, when it started and who started it.
near: Log aggregation
myth: Network logs show the same things.
truth: They do not show which process or user acted.
src: cysa 1.1

## Intrusion prevention system | control | Y1.1
is: Sits in-line and can block suspicious traffic.
seen: A signature match drops a connection before it reaches the server.
near: Web application firewall; Intrusion detection system
myth: It should block on every alert.
truth: A false positive would cut off real users, so test rules in alert mode first.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Intrusion detection system | control | Y1.3
is: Alerts on suspicious traffic without stopping it.
seen: A sensor reports a match, and an analyst decides what to do.
near: Intrusion prevention system; SIEM; EDR
myth: An alert proves a compromise.
truth: It shows an attempt. Check whether the target was affected.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## EDR | tool | Y1.3
is: Monitors endpoints in detail, detects suspicious behavior and allows isolating a host.
seen: An agent on every laptop records what runs, flags odd behavior and lets an analyst cut the machine off.
near: SIEM; Intrusion detection system
myth: It is another name for antivirus.
truth: Antivirus looks for known files. This one watches behavior.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## DMARC | protocol | Y1.3
is: A policy for mail that fails SPF or DKIM, read in the message header.
seen: An analyst sees "fail" in the header of a message that claims to be from the bank.
myth: A pass means that the message is safe.
truth: It shows that the domain is genuine. A criminal can own a genuine domain.
up: NIST CSF 2.0: Protect
src: cysa 1.3

## Vulnerability scan | process | Y2.1
is: Automatically checks systems, networks and applications for known weaknesses.
seen: Each week a tool compares every server with a database of known flaws and lists the matches.
near: Penetration testing
myth: All methods give the same result.
truth: A scan with credentials sees more than one from outside.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## Credentialed scan | process | Y2.1
is: A scan that signs in to the target, so it can see installed software and settings.
seen: Given an account, the tool finds missing patches it could not see from outside.
near: Vulnerability scan
myth: A scan without credentials gives a more complete picture.
truth: It shows the outsider's view. Signing in finds more, with fewer false alarms.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## Passive scan | process | Y2.1
is: Only listens to traffic, which is safer for fragile systems but sees less.
seen: In a factory, a tool lists devices just by watching what they send.
near: Vulnerability scan; Credentialed scan
myth: Passive discovery finds every device at once.
truth: It sees only devices that talk while it listens.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## CVSS | framework | Y2.3 Y2.2
is: A 0 to 10 score of severity, from None to Critical.
seen: Two findings score 9.8, but only one of them faces the internet.
near: EPSS; CVE
myth: Fix strictly from the highest score down.
truth: Add asset value and active exploitation to decide the order.
up: NIST CSF 2.0: Identify
src: cysa 2.3

## EPSS | framework | Y2.3
is: An estimate of how likely a vulnerability is to be exploited in the next 30 days.
seen: A team moves up a medium flaw because its chance of being attacked soon is 92%.
near: CVSS; CVE
myth: EPSS measures how much damage a flaw would do.
truth: It estimates likelihood. CVSS describes severity.
up: NIST CSF 2.0: Identify
src: cysa 2.3

## CVE | framework | Y2.2
is: A unique ID for a publicly known vulnerability.
seen: An analyst searches a scan report for one ID named in the news.
near: CVSS; EPSS
myth: It tells you how severe the flaw is.
truth: It only names the flaw. The score is separate.
up: NIST CSF 2.0: Identify
src: cysa 2.2

## False positive | concept | Y2.2 Y1.3
is: An alert or finding that turns out not to be real.
seen: A tool reports an old version, but the vendor had already fixed it without changing the number.
near: False negative
myth: False positives are harmless.
truth: They waste time and teach people to ignore alerts.
src: cysa 1.3; cysa 2.2

## False negative | concept | Y2.2 Y1.3
is: A real problem that the tool failed to report.
seen: The report was clean, yet a tester found the flaw by hand.
near: False positive
myth: False negatives are less serious than false positives.
truth: They are often worse, because nobody knows there is a problem.
src: cysa 1.3; cysa 2.2

## Remediation validation | process | Y2.3
is: Checking that a fix worked, usually by testing again.
seen: After the patch, the same check is run and the finding is gone.
myth: A closed ticket means a vulnerability is fixed.
truth: Only a new test shows it. Patches fail or miss machines.
src: cysa 2.3

## Exception | process | Y2.4 Y4.1
is: A finding that management agrees not to fix, with documented approval and a review date.
seen: A legacy machine stays unpatched until its replacement arrives in May.
near: Risk acceptance; Compensating control
myth: Once approved, it is closed forever.
truth: It has a review date, because the risk changes.
src: cysa 4.1; cysa 2.3

## Service level objective for patching | process | Y2.4 Y4.1
is: Target timeframes to fix each severity level, such as critical issues within days.
seen: Critical findings must be closed in 7 days and medium ones in 60.
myth: All findings should share the same deadline.
truth: Deadlines by severity put effort where the risk is.
src: cysa 2.3

## Orchestration | process | Y1.5
is: Connecting several tools and automated steps into one workflow.
seen: One alert opens a ticket, looks up the address and blocks it across three products.
near: Automation; SOAR
myth: Orchestration and automation are the same.
truth: Automation does one task by itself. Orchestration coordinates many.
src: cysa 1.5

## Automation | process | Y1.5
is: Having a task done by software without a person.
seen: A script disables accounts every night for staff who left.
near: Orchestration; SOAR
myth: Any task can be automated with no downside.
truth: A wrong rule repeats its mistake at speed. Add guard rails and review.
src: cysa 1.5

## SOAR | tool | Y1.5 Y1.3
is: A platform that runs response playbooks across security tools.
seen: A reported phishing email triggers a playbook that finds and removes every copy.
near: Orchestration; SIEM; Automation
myth: SOAR replaces analysts.
truth: It takes over routine steps so analysts can spend time on judgment.
up: NIST CSF 2.0: Respond
src: cysa 1.3

## Runbook | process | Y1.5 Y3.2
is: Written steps for handling a specific kind of event.
seen: At 3 a.m. a new analyst follows a page titled "Suspicious sign-in".
myth: Experienced teams do not need runbooks.
truth: Under stress, people skip steps. Written steps keep the response consistent.
up: NIST CSF 2.0: Respond
src: cysa 1.5; cysa 3.2

## Threat hunting | process | Y1.4
is: A proactive, human-led search for threats that no alert has caught, assuming a breach may already exist.
seen: With no alarm raised, an analyst tests the idea that someone is abusing remote tools.
near: Threat intelligence
myth: Threat hunting starts when an alert fires.
truth: That is alert response. Hunting starts from a hypothesis.
up: NIST CSF 2.0: Detect
src: cysa 1.4

## Indicator of compromise | concept | Y1.4 Y1.2
is: A trace that suggests a system has been breached.
seen: A known malicious file hash turns up on a laptop.
near: Beaconing
myth: Indicators stay useful for years.
truth: Attackers change addresses and files quickly, so indicators age fast.
up: NIST CSF 2.0: Detect
src: cysa 1.2

## Beaconing | attack | Y1.2
is: Malware calling home at regular intervals for instructions.
seen: One PC contacts the same address every 60 seconds, day and night.
near: Command and control; Indicator of compromise
myth: Small, regular connections are harmless because little data moves.
truth: Regular timing with no user present is a classic sign of a controlled machine.
up: MITRE ATT&CK: Command and Control
src: cysa 1.2

## Impossible travel | concept | Y1.2
is: Two sign-ins from places too far apart for the time between them.
seen: An account signs in from Manila, then from Paris 20 minutes later.
myth: Impossible travel always proves an account is stolen.
truth: A VPN can cause it too. Check it before you act.
src: cysa 1.2

## Whois lookup | tool | Y1.3
is: A query that shows who registered a domain and when.
seen: A sign-in link points to a domain that was registered yesterday.
myth: Whois always shows the real owner.
truth: Details are often hidden by privacy services or false.
up: MITRE ATT&CK: Reconnaissance
src: cysa 1.3

## Sandbox | tool | Y1.3
is: An isolated environment used to safely run and observe suspicious files or code.
seen: An attachment is opened in a throwaway machine, which records what it does.
myth: A file that does nothing in a sandbox is safe.
truth: Some malware detects the sandbox or waits before acting.
src: cysa 1.1; cysa 1.3

## Time synchronization | control | Y1.1
is: Keeping clocks on all systems in agreement, usually with NTP.
seen: Events from three servers cannot be put in order because their clocks differ.
myth: Clock differences of a few minutes do not matter in an investigation.
truth: Attack steps can be seconds apart. A wrong order gives a wrong story.
src: cysa 1.1

## AI hallucination | concept | Y1.6
is: Confident but incorrect or invented output from an AI system.
seen: An assistant cites a vulnerability number that does not exist.
near: AI prompt injection
myth: AI summaries of alerts can be sent on without checking.
truth: They can invent details. A person should check the evidence.
src: cysa 1.6

## AI data exposure | concept | Y1.6
is: Sensitive logs or data entered into external AI services, where they may be stored or leak.
seen: An analyst pastes customer logs into a public chatbot.
myth: Text typed into a public AI tool stays private.
truth: It may be stored or reused. Use approved tools and remove sensitive details.
src: cysa 1.6

## AI-assisted triage | process | Y1.6 Y1.5
is: Using machine learning to group and rank alerts for people to review.
seen: Two thousand alerts are grouped into 12 cases, with likely ones on top.
near: SOAR; Alert tuning
myth: A model trained once keeps working well.
truth: Attackers and networks change. Models drift and need checking.
src: cysa 1.6

## Incident response plan | process | Y3.2
is: An agreed plan for who does what when a security incident happens.
seen: Within minutes, everyone knows who leads, who calls legal and who talks to customers.
near: Runbook
myth: You can write the plan during the first incident.
truth: Roles, contacts and authority have to be settled before the pressure starts.
up: NIST CSF 2.0: Respond
src: cysa 3.2

## Tabletop exercise | process | Y3.2
is: A simulation that tests the plan before a real incident.
seen: A team learns that its contact list is two years old.
myth: It is a waste of time without real systems.
truth: It finds gaps in roles and communication cheaply.
up: NIST CSF 2.0: Respond
src: cysa 3.2

## Containment | process | Y3.2
is: Limiting the spread of damage, in the short term by isolating a host.
seen: To stop the damage from spreading, the team isolates one server and blocks the address it was calling.
near: Eradication; Recovery
myth: Reimage the machine at once.
truth: Contain and collect evidence first, or you lose the story.
up: NIST CSF 2.0: Respond
src: cysa 3.2

## Eradication | process | Y3.2
is: Removing the attacker's tools, accounts and way in.
seen: The malware is deleted, the rogue account removed and the hole patched.
near: Containment; Recovery
myth: Eradication means restoring service.
truth: That is recovery. Restore before removing the cause and the attacker returns.
up: NIST CSF 2.0: Respond
src: cysa 3.2

## Recovery | process | Y3.2
is: Bringing systems back to normal and watching for the attacker's return.
seen: Clean servers go live again under close monitoring for two weeks.
near: Containment; Eradication; Disaster recovery plan
myth: Recovery ends the moment systems are switched on.
truth: They need to be watched, because attackers often come back.
up: NIST CSF 2.0: Recover
src: cysa 3.2

## Lessons learned | process | Y4.2
is: A review after an incident to improve before the next one.
seen: Two weeks later, the team meets to ask what slowed them down.
near: Root cause analysis
myth: Lessons learned is for finding out who is to blame.
truth: Blame makes people hide facts. The aim is to improve the process.
up: NIST CSF 2.0: Identify
src: cysa 3.2; cysa 4.2

## Root cause analysis | process | Y3.3 Y4.2
is: Finding the underlying reason an incident could happen.
seen: The team keeps asking why until it finds that no one owned the server.
near: Lessons learned
myth: The root cause is the malware that was found.
truth: The malware is what happened. The cause is why it could get in and run.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Chain of custody | process | Y3.3
is: A record of who held evidence, when and why.
seen: Each time a drive changes hands, both people sign and note the time.
near: Order of volatility
myth: Chain of custody only matters for physical objects.
truth: Digital copies need it too, usually with a hash to show they are unchanged.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Order of volatility | concept | Y3.3
is: Collecting evidence that disappears soonest first.
seen: Memory is captured before the computer is shut down and its disk copied.
near: Chain of custody
myth: Copy the hard disk first, because it holds the most data.
truth: Memory and connections vanish at power-off. The disk will still be there.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Legal hold | process | Y3.3
is: A requirement to preserve relevant data when legal action is possible.
seen: Automatic deletion is paused for one user's mailbox.
myth: Normal retention rules still apply.
truth: It overrides them until the legal team lifts it.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Escalation | process | Y3.3 Y4.1
is: Passing an issue to someone with more authority or skill, by agreed rules.
seen: An analyst sees customer data leaving, which is above their authority, and phones the incident lead at once.
myth: Escalating too early is a sign of a weak analyst.
truth: Agreed triggers exist so that nobody has to guess, and waiting usually costs more.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Alert triage | process | Y3.3
is: Sorting alerts by severity, asset value and confidence to decide what to investigate first.
seen: A medium alert on a domain controller goes ahead of a high one on a test machine.
near: Alert tuning
myth: Work through alerts in the order they arrive.
truth: Asset value and confidence can move one to the front.
up: NIST CSF 2.0: Respond
src: cysa 1.3

## MITRE ATT&CK | framework | Y3.1 Y1.4
is: A public knowledge base of attacker tactics and techniques seen in real attacks.
seen: A report tags a stolen-password sign-in as T1078, Valid Accounts.
near: Cyber Kill Chain; Diamond Model
myth: An attack has to pass through every ATT&CK tactic in order.
truth: The tactics are a catalog. Real attacks skip, repeat and reorder them.
src: cysa 1.4; cysa 3.1

## Cyber Kill Chain | framework | Y3.1
is: Seven stages of an intrusion, from reconnaissance to actions on objectives.
seen: An analyst notes the attack was stopped at Delivery, before Exploitation.
near: MITRE ATT&CK; Diamond Model
myth: The Kill Chain describes insider attacks well.
truth: It was built around outside intrusion with malware. Insiders skip most of its stages.
src: cysa 1.4; cysa 3.1

## Diamond Model | framework | Y3.1
is: Relates four features of an event: adversary, capability, infrastructure and victim.
seen: Starting from one server address, an analyst links two attacks to the same group.
near: MITRE ATT&CK; Cyber Kill Chain
myth: The Diamond Model lists attack stages in order.
truth: It maps relationships. Stages belong to models such as the Kill Chain.
src: cysa 1.4; cysa 3.1

## Tactic | concept | Y3.1
is: The attacker's goal at one point in an attack, such as persistence.
seen: The column headings of a matrix, such as Initial Access and Exfiltration, say why the attacker acts.
near: Technique
myth: A tactic is the specific method used, such as phishing.
truth: That is a technique. The tactic is the reason for it.
src: cysa 3.1

## Technique | concept | Y3.1
is: How the goal is achieved, such as a scheduled task for persistence. Each one has an ID.
seen: Under the goal Persistence, one cell of a matrix reads Scheduled Task. It says how the goal is reached.
near: Tactic
myth: Each technique serves only one goal.
truth: Some serve several. A scheduled task can give execution, persistence and higher rights.
src: cysa 3.1

## Mean time to detect | concept | Y4.2 Y1.5
is: The average time from the start of an incident until it is noticed.
seen: On average, intrusions were found 9 days after they began.
near: Mean time to respond
myth: Mean time to detect counts from when the analyst opens the ticket.
truth: It counts from when the incident began, which is often much earlier.
up: NIST CSF 2.0: Detect
src: cysa 1.5; cysa 4.2

## Mean time to respond | concept | Y4.2 Y1.5
is: Average time from detection to response. State the definition you use, because some teams mean the full fix.
seen: Once an alert fires, 12 minutes pass on average before an analyst starts to act on it.
near: Mean time to detect
myth: A low response time means the program is healthy.
truth: Not by itself. Incidents may still go unnoticed for weeks.
up: NIST CSF 2.0: Respond
src: cysa 1.5; cysa 4.2

## Executive summary | concept | Y4.1 Y4.2
is: The part of a report that gives leaders the risk and business impact in plain language.
seen: The first page says what happened, what it cost and what is needed.
myth: It should list every technical detail.
truth: Details go further down, for the people who fix things.
src: cysa 4.1

## Incident timeline | concept | Y4.2 Y3.3
is: The events of an incident in order, with times and sources, recorded from the start.
seen: A table runs from the first bad sign-in at 02:11 to containment at 05:40.
myth: A timeline can be written from memory after the incident.
truth: Memory drifts. Entries should cite logs and be recorded as you go.
up: NIST CSF 2.0: Respond
src: cysa 4.2

## Stakeholder communication | process | Y4.1 Y4.2
is: Giving each group the information it needs, at the right time, through an agreed channel.
seen: Customers get one clear notice while engineers get the technical details.
near: Escalation; Executive summary
myth: During an incident, everyone should get every detail.
truth: Share by need. Loose details can tip off the attacker or cause legal trouble.
up: NIST CSF 2.0: Respond
src: cysa 4.1

## Breach notification | process | Y4.2
is: Telling authorities or affected people about a breach, as the law requires.
seen: A company has 72 hours to inform a regulator about exposed personal data.
myth: A company can wait until the investigation is complete before notifying.
truth: Many laws set a deadline from discovery. Report what you know and update it.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Inhibitor to remediation | concept | Y4.1 Y2.3
is: Something that delays a fix, such as a contract, unclear ownership or downtime that the business cannot allow.
seen: A patch waits because the vendor's support contract forbids changes.
near: Exception
myth: If a fix is delayed, the security team has failed.
truth: The cause is often a business limit. Naming it in the report gets it resolved.
src: cysa 2.3

## OWASP Top 10 | framework | Y3.1
is: A list of the most critical web application security risks, used to classify web findings.
seen: A report groups six findings under Broken Access Control.
myth: It covers every web flaw.
truth: It covers the most critical groups. Other flaws still matter.
src: cysa 3.1

## OSINT | process | Y1.4
is: Open-source intelligence, one of several sources of threat information.
seen: An analyst learns about a new campaign from public blogs, news and social media.
myth: Public information is not worth much.
truth: It is often the fastest source. Rate how reliable it is before you act.
up: MITRE ATT&CK: Reconnaissance
src: cysa 1.4

## Banner grabbing | process | Y2.2
is: Reading the text a service sends to learn its software and version.
seen: An analyst connects to port 22, and the service introduces itself as "SSH-2.0-OpenSSH_8.2p1".
myth: A banner always tells the truth about the version.
truth: It can be changed, and fixes are often added without a new number.
up: MITRE ATT&CK: Reconnaissance
src: cysa 2.2

## PowerShell | tool | Y1.3
is: A Windows shell and scripting language that works with objects.
seen: On a Windows server, an analyst types Get-Service in a command shell to list what is active.
myth: PowerShell passes plain text between commands, like Bash.
truth: It passes objects, so properties can be used directly.
up: MITRE ATT&CK: Execution
src: cysa 1.3

## Nmap | tool | Y2.1
is: A scanner that finds hosts, open ports, services and versions.
seen: Running it with -sV lists each open port with its software version.
near: Wireshark
myth: A default Nmap scan checks all 65,535 TCP ports.
truth: By default it checks the 1,000 most common. Use -p- for all of them.
src: cysa 2.1

## Wireshark | tool | Y1.3
is: A tool for inspecting captured network packets.
seen: An analyst filters http.request and reads each header.
near: Packet capture; Nmap
myth: Wireshark can capture any device on the network from anywhere.
truth: On a switched network it sees mostly its own traffic, unless traffic is mirrored.
src: cysa 1.3

## DAST | process | Y2.1
is: Testing a running application from the outside.
seen: A tool sends odd input to the live test site and watches the replies.
near: SAST; Software composition analysis
myth: DAST points to the exact line of faulty code.
truth: It sees only behavior. SAST reads the code.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## SAST | process | Y2.1
is: Testing source code without running it.
seen: A check in the build flags line 88 for joining user input into a query.
near: DAST; Software composition analysis
myth: SAST finds problems in how the live server is configured.
truth: It reads code, not the running environment.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## Software composition analysis | process | Y2.1
is: Finding known flaws in the third-party components an application uses.
seen: A build stops because a logging library it includes has a published flaw.
near: SAST; DAST
myth: Your code is safe if your own developers wrote no flaws.
truth: Most applications are largely third-party code, and its flaws are yours too.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## Finding validation | process | Y2.2
is: Checking whether a reported weakness is a true or a false positive.
seen: An analyst logs in to a host and sees that the patch is already there.
near: Remediation validation; False positive
myth: The scanner is always right.
truth: It can misread versions, so confirm before you assign work.
src: cysa 2.2

## Default credentials | attack | Y2.2
is: A misconfiguration in which the original login still works.
seen: A scan opens a storage device with the maker's own password.
near: Brute force
myth: It is a low-priority finding.
truth: It takes no skill to use, so fix it early.
up: MITRE ATT&CK: Initial Access
src: cysa 2.2

## MFA fatigue | attack | Y1.2
is: Sending repeated approval prompts until the user accepts one.
seen: At 2 a.m. a phone buzzes 30 times with sign-in requests, and its owner taps yes.
near: Password spraying
myth: Push approval makes stolen passwords worthless.
truth: People can be worn down. Number matching or hardware keys resist this.
up: MITRE ATT&CK: Credential Access
src: cysa 1.2

## Privilege escalation | attack | Y1.2 Y3.1
is: A standard account suddenly gaining admin rights or running privileged commands.
seen: A log shows a marketing user added to the domain administrators.
near: Lateral movement
myth: New rights always come from IT.
truth: Match each change with a request. No request means you should investigate.
up: MITRE ATT&CK: Privilege Escalation
src: cysa 1.2; cysa 3.1

## Overly permissive IAM role | concept | Y2.2
is: A cloud misconfiguration that grants more rights than needed.
seen: A backup job's role could delete every database.
near: Shared responsibility model
myth: It is harmless until someone misuses it.
truth: One leaked key turns those rights over to an attacker.
src: cysa 2.2

## Persistence | attack | Y1.2 Y3.1
is: New scheduled tasks, startup entries or services that let malware survive reboots.
seen: An unknown service starts again after every restart.
near: Command and control; Beaconing
myth: Killing the process removes the threat.
truth: Find and remove what starts it, or it returns.
up: MITRE ATT&CK: Persistence
src: cysa 1.2; cysa 3.1

## Command and control | attack | Y1.2 Y3.1
is: The channel an attacker uses to direct compromised machines.
seen: Infected PCs collect orders from comments on an ordinary-looking web page.
near: Beaconing; Persistence
myth: Blocking unusual ports stops command and control.
truth: Much of it hides in normal HTTPS or DNS traffic.
up: MITRE ATT&CK: Command and Control
src: cysa 1.2; cysa 3.1

## Lateral movement | attack | Y1.2 Y3.1
is: Spreading from the first machine an attacker controls to more of them.
seen: A receptionist's PC signs in to twelve servers it has never used before.
near: Privilege escalation
myth: An attacker's first machine is usually their real target.
truth: It is usually just the easiest way in.
up: MITRE ATT&CK: Lateral Movement
src: cysa 3.1

## Exfiltration | attack | Y1.2
is: Data leaving the network, often seen as large or unusual outbound transfers.
seen: At 3 a.m. a database server sends 60 GB to a storage site that the company does not use.
myth: It is always one big transfer.
truth: It can trickle out slowly or hide inside DNS.
up: MITRE ATT&CK: Exfiltration
src: cysa 1.2

## Preserving evidence | process | Y3.3
is: Keeping proof of what was done, stored securely, before cleaning up.
seen: Screenshots and command logs are encrypted and saved before tools are removed.
myth: Test evidence can stay on the tester's laptop for as long as they like.
truth: It is sensitive. The contract says how it is protected and when it is destroyed.
src: cysa 3.3

## Inherent risk | concept | Y2.4
is: The risk that exists before controls.
seen: A public login page is rated high before any protection is counted.
near: Residual risk
myth: It is the figure to report after a fix.
truth: After a fix, report what remains, the residual risk.
src: cysa 2.4

## Residual risk | concept | Y2.4
is: The risk that remains after controls are applied.
seen: After a patch and a filter, the rating drops from high to low.
near: Inherent risk; Risk acceptance
myth: It should reach zero.
truth: Some always remains. The question is whether it is acceptable.
src: cysa 2.4

## Risk tolerance | concept | Y2.4
is: How much risk is acceptable for one specific case.
seen: A team may leave a medium finding open for 30 days, but no longer.
near: Risk appetite
myth: It is the same for every system.
truth: A payment system gets less room than a test server.
up: NIST CSF 2.0: Govern
src: cysa 2.4

## Single loss expectancy | concept | Y2.4
is: A money value for one occurrence of a loss, used in quantitative analysis.
seen: One attack would stop the shop for one day, and that day is priced at 15,000.
near: Annualized loss expectancy
myth: It already includes how often it happens.
truth: Frequency comes from ARO. Multiply the two for ALE.
src: cysa 2.4

## Annualized rate of occurrence | concept | Y2.4
is: How often a loss is expected per year, used to work out ALE.
seen: Three phishing losses a year give a rate of 3.
near: Annualized loss expectancy
myth: It is a guess with no basis.
truth: It comes from past incidents and industry data.
src: cysa 2.4

## GDPR | framework | Y2.4
is: A European privacy regulation that can require an incident to be reported.
seen: A leak of customer records in Germany starts a 72-hour clock.
near: HIPAA
myth: Only the legal team needs to know about it.
truth: Analysts must escalate quickly, because the clock starts early.
src: cysa 2.4

## HIPAA | framework | Y2.4
is: A health privacy law that shapes how incidents and vulnerabilities are handled.
seen: A clinic in Texas must follow a U.S. health law when a laptop with patient charts is stolen.
near: GDPR
myth: It applies to every company with staff health data.
truth: It covers health care organizations and those who handle records for them.
src: cysa 2.4

## PCI DSS | framework | Y2.4
is: A card standard that requires regular internal scans and quarterly external scans.
seen: An approved vendor scans a shop's public addresses every three months.
myth: One yearly scan is enough.
truth: External scans are due each quarter, and again after major changes.
src: cysa 2.4

## CIS Controls | framework | Y2.4
is: A framework of prioritized safeguards that helps guide vulnerability work.
seen: A small team works down a published, prioritized list that starts with knowing its devices and software.
myth: It is a law.
truth: It is voluntary guidance that many organizations adopt.
src: cysa 2.4

## Deterrent control | control | Y2.4
is: A control type that discourages an attempt.
seen: A login banner warns that all activity is monitored and logged.
near: Preventive control; Directive control
myth: It gives analysts something to detect.
truth: It only discourages. Detection needs its own control.
src: cysa 2.4

## Corrective control | control | Y2.4
is: A control type that repairs or restores after an event.
seen: A playbook resets a stolen account and removes its mail rules.
myth: It is the same as detection.
truth: Detection finds the problem. This one fixes it.
src: cysa 2.4

## Directive control | control | Y2.4
is: A control type that sets out required behavior.
seen: A policy tells staff to report a lost phone within an hour.
near: Deterrent control
myth: It works without other controls.
truth: People can ignore it, so pair it with controls that check.
src: cysa 2.4

## Snapshot | concept | Y3.3
is: A saved state of a virtual machine that can serve as evidence.
seen: An analyst saves a cloud server's state before it is shut down.
myth: It is a full substitute for a disk image.
truth: It is quick and useful, but note how it was taken and verify it.
src: cysa 3.3

## Executive scorecard | concept | Y4.1
is: A report component that shows leaders risk, progress and compliance at a glance.
seen: One page shows patch rates against the target for each unit.
near: Security dashboard; Executive summary
myth: It should show raw scan counts.
truth: Counts without context mislead. Show risk and direction.
up: NIST CSF 2.0: Govern
src: cysa 4.1

## Model drift | concept | Y1.6
is: A loss of accuracy that continuous review of an AI system should catch.
seen: A detection model misses new phishing styles that it once caught.
near: Model poisoning
myth: A model that passed its tests stays accurate.
truth: Attackers and data change, so keep checking it.
src: cysa 1.6

## SAML | protocol | Y1.1
is: A common standard for federation between an identity provider and other domains.
seen: An alert shows a sign-in statement that the identity provider never issued.
near: OpenID Connect; OAuth; Federation; Single sign-on
myth: A valid statement proves the login was real.
truth: A stolen signing key can forge one, so compare both sides' logs.
src: cysa 1.1

## OAuth | protocol | Y1.1
is: A federation standard for authorization, version 2.0.
seen: A log shows a user granting an unknown app access to their mailbox.
near: OpenID Connect; SAML
myth: A password reset removes the app's access.
truth: The token still works. Revoke the app's consent as well.
src: cysa 1.1

## OpenID Connect | protocol | Y1.1
is: An authentication layer built on OAuth.
seen: A sign-in log shows an ID token, added on top of OAuth, from the provider that confirmed the user.
near: OAuth; SAML; Single sign-on
myth: It replaces access checks in the app.
truth: It says who the user is. The app still decides what they may do.
src: cysa 1.1

## Kerberos | protocol | Y1.1
is: A sign-in protocol used by directory services such as Active Directory.
seen: An analyst sees one account request tickets for forty services in a minute.
near: Single sign-on
myth: A valid ticket means a legitimate user.
truth: Tickets can be stolen or forged, so look at the pattern.
src: cysa 1.1

## LDAP | protocol | Y1.1
is: The way systems query directory services such as Active Directory.
seen: A workstation asks the directory for every user, which it has never done.
myth: Directory queries are always harmless.
truth: A sudden flood of them can be an attacker mapping the network.
up: OSI model: Layer 7, Application
src: cysa 1.1

## Passkey | control | Y1.1
is: A passwordless FIDO2 method that is resistant to phishing.
seen: A fake login page gets nothing, because there is no password to type.
near: Multifactor authentication
myth: Every type of MFA resists phishing equally.
truth: Codes and push prompts can be relayed. This cannot.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Just-in-time access | control | Y1.1
is: Privileged access that is granted for a short time through PAM.
seen: An alert shows admin rights in use outside any approved time slot.
near: Privileged access management; Least privilege
myth: It makes monitoring unnecessary.
truth: Approved time slots make misuse easier to spot, if someone looks.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Need to know | concept | Y4.2
is: Limiting details to protect evidence, privacy and the investigation.
seen: Only four people hear which employee is under review.
near: Least privilege
myth: Everyone in security should see every case.
truth: Wide sharing can tip off a suspect or expose private data.
src: cysa 4.2

## Password vaulting | control | Y1.1
is: Storing admin and service credentials in PAM so that their use is controlled and monitored.
seen: A log shows who took out the backup account's password, and when.
near: Privileged access management
myth: It protects a password already in use elsewhere.
truth: Change the password when it goes in, or old copies still work.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Service account | concept | Y1.1
is: A non-human identity that is often over-privileged and rarely reviewed.
seen: A backup identity signs in to a desktop, which it should never do.
myth: It is safer because no person uses it.
truth: Its password often never changes, which attracts attackers.
src: cysa 1.1

## Conditional access | control | Y1.1
is: Decides each sign-in by context, such as device health, place and risk.
seen: A login from an unmanaged tablet abroad is asked for more proof.
near: Multifactor authentication
myth: It runs once, when the account is made.
truth: It checks every sign-in, and conditions can change the answer.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Next-generation firewall | control | Y1.1
is: Filters traffic with application awareness and intrusion prevention.
seen: A log shows an unapproved remote control app running over port 443.
near: Web application firewall; Intrusion prevention system
myth: Port 443 traffic is always web browsing.
truth: Any app can use that port. This firewall looks at what it really is.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Proxy server | control | Y1.1
is: Handles outbound requests for users, with filtering, caching and logging.
seen: A log lists every address an infected laptop asked for.
near: Reverse proxy
myth: It records only blocked sites.
truth: It logs allowed requests too, which helps to rebuild what happened.
up: OSI model: Layer 7, Application
src: cysa 1.1

## Reverse proxy | control | Y1.1
is: Sits in front of servers, takes requests from outside and passes them on.
seen: Visitors reach one address, and the real web servers stay hidden.
near: Proxy server; Web application firewall
myth: It filters what employees browse.
truth: That is a forward proxy. This one faces the visitors.
up: OSI model: Layer 7, Application
src: cysa 1.1

## Network access control | control | Y1.1
is: Checks a device's identity and health before letting it on the network.
seen: A laptop with missing patches lands in a quarantine network.
near: Conditional access
myth: It only checks the password.
truth: It also looks at the state of the device.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Multi-cloud | concept | Y1.1
is: One or more cloud providers used together, which makes consistent visibility harder.
seen: An analyst checks two consoles to follow one attacker.
myth: One provider's tools show everything.
truth: Each sees only its own platform, so bring the logs together.
src: cysa 1.1

## Infrastructure as code | concept | Y1.1
is: Defining infrastructure in version-controlled code so builds are repeatable and can be scanned for misconfigurations.
seen: A check stops a change that would open a database to the internet.
myth: Fix a wrong setting directly on the server.
truth: The next build brings it back. Fix the definition.
src: cysa 1.1

## Serverless | concept | Y1.1
is: Short-lived workloads that need least privilege configuration and their own monitoring.
seen: An alert shows a function calling a service it never used before.
myth: There is nothing for the customer to secure.
truth: Code, permissions and logs are still the customer's job.
src: cysa 1.1

## CASB | control | Y1.1
is: Sits between users and cloud apps to see and control what happens.
seen: A tool blocks an upload of client files to a personal cloud drive.
near: SASE
myth: It is a cloud provider's own firewall.
truth: It is a checkpoint the customer runs across many cloud apps.
src: cysa 1.1

## DNS | protocol | Y1.1
is: A name service whose logs show which domains were requested.
seen: A log shows which domain names a laptop looked up before it was infected.
myth: Name lookups are too common to be useful.
truth: They reveal malware that calls home or hides data in queries.
up: OSI model: Layer 7, Application
src: cysa 1.1

## Syslog | protocol | Y1.1
is: The common way for devices to send log messages to a collector, on UDP port 514.
seen: A firewall and a printer both send their messages to one server.
near: Log aggregation
myth: Messages always arrive and stay private.
truth: Plain UDP can be lost or read. TLS on TCP 6514 protects them.
up: OSI model: Layer 7, Application
src: cysa 1.1

## Self-signed certificate | concept | Y2.2
is: A weak cryptography finding, because no trusted authority vouches for it.
seen: A scan reports an internal site that every browser warns about.
myth: It means that traffic is not encrypted.
truth: Traffic is encrypted, but you cannot be sure who is at the other end.
src: cysa 2.2

## Legacy application | concept | Y2.3
is: An old or proprietary system that can block remediation, because no patches exist.
seen: A payroll tool runs only on a system from 2012.
near: End of life
myth: The finding can be ignored if no patch exists.
truth: Isolate it, add monitoring and record the accepted risk.
src: cysa 2.3

## Unskilled attacker | concept | Y1.4
is: A threat actor type with few resources, also called a script kiddie.
seen: A log shows a noisy, well-known tool aimed at a server it does not fit.
near: Hacktivist
myth: Its scans can be ignored.
truth: The same tool works well against a system you forgot to patch.
src: cysa 1.4

## Open service port | concept | Y1.2
is: A port that answers from outside because a service is listening.
seen: A scan of the office finds a database reachable from the internet.
myth: Every one is a hole.
truth: Some are needed. The risk is the ones nobody meant to expose.
src: cysa 2.2

## Directory traversal | attack | Y1.2 Y2.2
is: Reading files outside the intended directory.
seen: A web log shows ../../etc/passwd in a request.
near: Command injection
myth: Only a signed-in user can do it.
truth: Often it takes only a web address, so check whether the server answered.
up: OWASP Top 10: Broken access control
src: cysa 2.2

## Missing logs | concept | Y1.2
is: Cleared logs, an indicator of defense evasion.
seen: A server's records stop at 1:10 a.m. and begin again at 4, although it never went down.
near: Defense evasion
myth: An empty log means a quiet night.
truth: A gap can mean that someone erased the record.
up: MITRE ATT&CK: Defense Evasion
src: cysa 1.2

## Resource consumption | concept | Y1.2
is: A sudden, unexplained use of CPU, memory or disk.
seen: A server with no planned work suddenly runs its processor at 100 percent all weekend.
myth: It only means old hardware.
truth: It can be a cryptominer or an attack in progress.
up: MITRE ATT&CK: Impact
src: cysa 1.2

## Bug bounty | process | Y2.4
is: Pays outside researchers who report flaws.
seen: A company rewards a student for finding a login bypass.
near: Responsible disclosure; Penetration testing
myth: Anyone may attack the company in any way.
truth: There are rules on scope and conduct.
up: NIST CSF 2.0: Identify
src: cysa 2.4

## Responsible disclosure | process | Y2.4
is: A program through which outsiders can report vulnerabilities safely.
seen: A researcher uses the company's report form to describe a flaw.
near: Bug bounty
myth: Reports from strangers should go to the police.
truth: Good programs thank them, set rules and fix the flaw.
up: NIST CSF 2.0: Identify
src: cysa 2.4

## Threat feed | tool | Y1.4 Y1.3
is: Data that a threat intelligence platform gathers and enriches for analysts.
seen: A partner delivers a fresh list of bad addresses every hour, ready to load into the firewall.
near: Threat intelligence platform; Threat intelligence
myth: Block everything on every list.
truth: Lists contain errors and old entries. Check confidence and age first.
up: NIST CSF 2.0: Identify
src: cysa 1.3

## ISAC | concept | Y1.4
is: An information sharing group whose members warn each other about threats.
seen: An energy company receives indicators from another member before it is attacked.
near: Threat feed
myth: Members share details of their weaknesses.
truth: They share threats and indicators, usually with sharing limits.
up: NIST CSF 2.0: Identify
src: cysa 1.4

## Dark web | concept | Y1.4
is: Hidden sites that analysts monitor for stolen data and planned attacks.
seen: A monitoring service finds staff passwords for sale.
myth: A listing proves a new breach.
truth: It may be old data, so check it and reset what is still valid.
src: cysa 1.4

## CWE | framework | Y2.2
is: A catalog of types of weaknesses.
seen: A report groups twelve findings under one kind of coding error.
near: CVE
myth: It lists specific flaws in specific products.
truth: That is CVE. This names the kind of mistake.
up: NIST CSF 2.0: Identify
src: cysa 2.2

## SCAP | framework | Y2.1
is: Standard content that tools such as OpenSCAP use to check settings.
seen: Two scanners from different makers read the same standard policy file and report in the same format.
myth: It fixes the settings it checks.
truth: It measures them. Fixing is a separate step.
src: cysa 2.1

## Agentless scanning | process | Y2.1
is: Scanning that connects over the network and needs no installed software.
seen: A scan checks network switches that cannot run extra software.
near: Credentialed scan
myth: It sees everything on roaming laptops.
truth: It misses devices that are offline or away. Agents handle those better.
up: NIST CSF 2.0: Identify
src: cysa 2.1

## SPF | protocol | Y1.2 Y1.3
is: An email check whose failure in the header is a warning sign.
seen: A header shows that the sending server was not on the domain's list.
near: DKIM; DMARC
myth: A failure always means an attack.
truth: Forwarding and wrong records can cause it too.
up: NIST CSF 2.0: Protect
src: cysa 1.2

## DKIM | protocol | Y1.2 Y1.3
is: Signs email so that the receiver can tell it was not changed.
seen: A message altered on the way fails its signature check.
near: SPF; DMARC
myth: It lists allowed servers.
truth: That is SPF. This is a signature.
up: NIST CSF 2.0: Protect
src: cysa 1.2

## Ticketing | process | Y1.5
is: Tracks each incident or task from start to finish.
seen: An alert opens a case, assigns an owner and records each step.
myth: It only slows analysts down.
truth: It keeps work from getting lost and leaves a record.
src: cysa 1.5

## Evidence acquisition | process | Y3.3
is: Collects digital evidence without changing it.
seen: An analyst copies a disk through a write blocker and records its hash.
near: Order of volatility; Chain of custody
myth: Copying the files is enough.
truth: Use a bit-for-bit image, and take short-lived data first.
up: NIST CSF 2.0: Respond
src: cysa 3.3

## Exemption | concept | Y2.4
is: Approval to leave a rule unmet, because fixing it is not possible.
seen: A lab system cannot meet the scanning rule at all, so it is officially released from it.
near: Exception
myth: It removes the risk.
truth: The risk stays, so it should be recorded and reviewed.
src: cysa 2.3

## Indicator of attack | concept | Y1.2
is: A sign of what an attacker is doing right now.
seen: No known bad file is present, but right now a word processor is opening a command shell that lists all admins.
near: Indicator of compromise
myth: It is a file hash from a past breach.
truth: That is an indicator of compromise. This one is about behavior.
up: NIST CSF 2.0: Detect
src: cysa 1.2

## Normal baseline | concept | Y1.2
is: The usual pattern that you compare against.
seen: The server normally sends 2 GB a day, and today it sent 90.
near: Configuration baseline
myth: It is set once and kept.
truth: Normal changes, so it needs updating.
up: NIST CSF 2.0: Detect
src: cysa 1.2

## DNS tunneling | attack | Y1.2
is: Hides data or commands inside DNS lookups.
seen: One laptop looks up thousands of long, random-looking names under one domain.
near: Domain generation algorithm; Beaconing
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

## Rogue device | concept | Y1.2
is: Unauthorized equipment on the network.
seen: An unknown access point appears under a meeting room table.
near: Shadow IT
myth: It is always an attacker's.
truth: Staff plug things in too. It still needs to go.
src: cysa 1.2

## Process anomaly | concept | Y1.2
is: An unknown program, one with an unexpected parent, or one running from a temp folder.
seen: A spreadsheet app launches PowerShell from a temp folder.
near: Indicator of attack; Persistence
myth: The antivirus would have caught it.
truth: Each part is legitimate. The combination is not.
src: cysa 1.2

## Defense evasion | attack | Y1.2 Y3.1
is: Disabled antivirus or EDR, cleared logs or tampered security settings.
seen: The endpoint agent stops minutes before files start changing.
near: Missing logs
myth: A stopped agent is only a glitch.
truth: Treat it as a lead until it is explained. In 2026, ATT&CK split this tactic into Stealth and Defense Impairment.
up: MITRE ATT&CK: Stealth; Defense Impairment
src: cysa 1.2

## Cloud audit log | tool | Y1.1
is: Records who did what in a cloud account.
seen: A log shows that a new admin key was created at 4 am.
near: Endpoint log
myth: It shows the content of files.
truth: It records actions on the account, not the data itself.
src: cysa 1.1

## Zeek | tool | Y1.3
is: A network analysis framework that produces rich logs of network activity.
seen: A network monitor writes one rich record per connection, and an analyst looks up every certificate a host saw last week.
near: Suricata; Wireshark; NetFlow
myth: It blocks attacks.
truth: It records and describes. Blocking is an IPS's job.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Suricata | tool | Y1.3
is: A signature-based IDS/IPS engine for network traffic, like Snort.
seen: An open-source engine compares network traffic with its signatures and drops a packet that matches a known exploit.
near: Zeek; Intrusion detection system; Intrusion prevention system
myth: It finds brand-new attacks best.
truth: Signatures match known patterns. New attacks need other methods.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## tcpdump | tool | Y1.3
is: Captures packets from the command line.
seen: On a server with no desktop, an analyst records traffic on port 53.
near: Wireshark; Packet capture
myth: It is a graphical tool.
truth: That is Wireshark, which can open its files.
src: cysa 1.3

## Threat intelligence platform | tool | Y1.3 Y1.4
is: Aggregates and enriches threat feeds, then matches the indicators against your environment.
seen: One tool gathers six feeds, adds context and shows that a listed address appeared in your logs yesterday.
near: Threat feed; SIEM
myth: It is a news site.
truth: Its value is matching outside data with your own.
src: cysa 1.3

## UEBA | tool | Y1.3
is: Learns how users and devices normally act and flags changes.
seen: An accountant's account starts reading engineering files at night.
near: SIEM; Anomaly-based detection
myth: It uses a list of known attacks.
truth: It compares against normal behavior, so it can catch the unknown.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## XDR | tool | Y1.3
is: Extends endpoint detection by joining data from more sources.
seen: One case connects a phishing email with the process it started.
near: EDR; SIEM
myth: It makes analysts unnecessary.
truth: It joins the pieces. People still decide what they mean.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Network detection and response | tool | Y1.3
is: Analyzes network traffic to detect threats that bypass the endpoint.
seen: A printer with no agent is caught talking to a strange server.
near: EDR; Intrusion detection system
myth: It needs software on every device.
truth: It watches the traffic, so it covers devices that cannot run an agent.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Regular expression | tool | Y1.3
is: A pattern for finding text.
seen: One line finds every IP address in a huge log.
myth: It understands meaning.
truth: It matches shape only, so test it on real data.
src: cysa 1.3

## Signature-based detection | concept | Y1.3
is: Matches known patterns of malicious activity.
seen: A rule recognizes the exact bytes of an old worm, but misses a version with one byte changed.
near: Anomaly-based detection
myth: It can spot an attack that nobody has seen before.
truth: Unknown attacks have no pattern yet. Anomaly detection can help there.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## Anomaly-based detection | concept | Y1.3
is: Flags what differs from normal.
seen: An alert says a login pattern has never been seen before.
near: Signature-based detection; UEBA
myth: It has fewer false alarms.
truth: It can catch the unknown, at the price of more false alarms.
up: NIST CSF 2.0: Detect
src: cysa 1.3

## STIX | protocol | Y1.4
is: A standard that describes threat information so tools can share it.
seen: A partner sends a record that links an actor, a tool and its indicators.
near: TAXII
myth: It moves the data between systems.
truth: TAXII does that. This one describes the content.
src: cysa 1.4

## TAXII | protocol | Y1.4
is: The way threat information is moved between systems.
seen: A server delivers new indicators to subscribers every hour.
near: STIX
myth: It describes the threat.
truth: That is STIX. This is the delivery truck.
src: cysa 1.4

## Strategic intelligence | concept | Y1.4
is: The level of threat intelligence made for executives.
seen: A brief says that attacks on hospitals doubled this year.
near: Tactical intelligence
myth: It gives analysts addresses to block.
truth: Tactical intelligence does that. This helps leaders decide.
src: cysa 1.4

## Tactical intelligence | concept | Y1.4
is: Technical details that defenders can use at once.
seen: A list of hashes and techniques goes straight into detection rules.
near: Strategic intelligence; Indicator of compromise
myth: It is written for the board.
truth: Leaders need the strategic view.
src: cysa 1.4

## Confidence level | concept | Y1.4
is: How reliable and credible an intelligence source and its claims are.
seen: A report says an actor was involved, with moderate certainty.
myth: A published claim is a fact.
truth: Rate the source and the evidence before acting.
src: cysa 1.4

## Attack surface management | process | Y1.4 Y2.1
is: Continuously discovering and assessing exposed assets, including shadow IT, that attackers could reach.
seen: A service watches the company from outside every day and lists each address and login page an attacker could find.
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

## Playbook | process | Y1.5 Y3.2
is: The response workflow for one scenario, such as phishing.
seen: For phishing only, one page says who to notify, when to isolate a machine and when to escalate.
near: Runbook; Incident response plan
myth: Playbook and runbook are two words for one thing.
truth: A runbook has the detailed steps for one task inside the workflow.
up: NIST CSF 2.0: Respond
src: cysa 1.5; cysa 3.2

## Single pane of glass | concept | Y1.5
is: One consolidated view of data from multiple tools.
seen: An analyst stops switching between six consoles, because one screen now shows all of them.
near: Security dashboard
myth: It replaces the tools.
truth: It shows them in one place. The tools still do the work.
src: cysa 1.5

## Alert enrichment | process | Y1.5
is: Adds context to an alert automatically.
seen: An alert arrives with the asset's owner and the address's reputation.
near: Alert triage; Alert tuning
myth: It closes the alert.
truth: It helps a person decide faster.
src: cysa 1.5

## Model poisoning | attack | Y1.6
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

## Human in the loop | control | Y1.6 Y1.5
is: A person approves important automated decisions.
seen: The tool suggests blocking a payment server, and an analyst says no.
myth: It means automation has failed.
truth: High-impact actions deserve a second look.
src: cysa 1.6

## Deepfake | attack | Y1.6
is: Fake audio or video made by AI.
seen: The manager's voice on the phone asks for an urgent transfer.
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

## Nessus | tool | Y2.1
is: A widely used vulnerability scanner, like OpenVAS.
seen: An analyst runs this scanner, a commercial cousin of OpenVAS, and gets 60 missing patches across 20 servers.
myth: It proves that each flaw can be exploited.
truth: It reports likely flaws. Someone must confirm them.
src: cysa 2.1

## Scheduled task | concept | Y1.2
is: A persistence mechanism that runs malware again at a set time.
seen: A new job runs a script from a temp folder every hour.
near: Registry run key
myth: Any job you do not know is malicious.
truth: Software creates them too. Check the path, the author and the date.
up: MITRE ATT&CK: Persistence
src: cysa 1.2

## Registry run key | concept | Y1.2
is: A Windows setting that starts programs at login.
seen: A strange entry points to a file in a temp folder.
near: Scheduled task
myth: Deleting the file is enough.
truth: Remove the entry too, and find what created it.
up: MITRE ATT&CK: Persistence
src: cysa 1.2

## Public storage bucket | concept | Y1.2 Y2.2
is: Cloud storage that anyone on the internet can open.
seen: Anyone who knows a web address can list thousands of scanned IDs in the company's cloud, with no login.
near: Overly permissive IAM role
myth: A hard-to-guess name protects it.
truth: Names are guessed by tools all day.
src: cysa 2.2; cysa 1.2
