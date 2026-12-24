## scan-pick-method | match | Y2.1
title: A scan for each target
ask: Match each situation with the scan that suits it.
- Laptops that rarely come to the office :: Agent-based scanning
- Fragile controllers in a water plant :: Passive monitoring
- A full list of missing patches on a server :: Credentialed scan
- What the public can reach :: External scan
why: Agents report from anywhere, passive tools only listen, credentials show the inside of a host, and an external scan runs from the internet.
src: cysa 2.1

## scan-segment-gap | policy | Y2.1 Y2.2
title: The empty segment
ask: The scanner reports zero hosts in the finance segment, but 40 PCs work there. What is the best next step?
* Place a sensor inside the segment :: The firewall between the segments blocks the probes, so scan from within.
- Report finance as clean :: Nothing was scanned, so nothing is known.
- Turn the firewall off for good :: That removes the protection the segment exists for.
- Raise the scan sensitivity :: Harder probes are blocked just the same.
why: Network boundaries can block scanners. Scanners or sensors may be placed inside each segment.
src: cysa 2.1

## app-test-types | map | Y2.1
title: Name the test
ask: Which method is this?
clue: The build stops because a third-party library in the project has a published flaw.
from: situation
* Software composition analysis :: It finds known-vulnerable libraries and dependencies.
- DAST :: It tests a running web app from outside.
- SAST :: It reviews the team's own code for flaws.
- Compliance scanning :: It checks settings against a baseline.
why: Software composition analysis compares the parts of an app, often from an SBOM, with known vulnerabilities.
src: cysa 2.1

## scan-plan-notes | log | Y2.1
title: Review the scan plan
ask: Mark every line of this scan plan that should be changed before it runs.
- Scope: all office subnets, from the asset inventory :: A clear scope based on a current list.
* Time: Monday 10:00, busiest hour of the online shop :: Pick a window that limits impact on the business.
- Credentials: read-only scan account from the vault :: The right depth with few rights.
* Pump controllers: aggressive active scan :: Fragile industrial devices need passive monitoring or carefully tuned scans.
- Results: sent to the vulnerability team only :: Reports show how to attack the organization.
why: Scans can slow networks or crash fragile systems, so the time and the intensity must fit the target.
src: cysa 2.1

## build-scan-request | command | Y2.1
title: Ask for a scan window
ask: Build the request that gives the owner everything they need to agree.
parts: Scan the 12 payroll servers ~ with a read-only account ~ on Sunday, 01:00 to 04:00 ~ and stop if response time doubles
extra: whenever we have time :: The owner needs an exact window. ~ with the domain admin password :: A scan account needs read access, not full control.
why: State the scope, the access, the window and the stop rule.
src: cysa 2.1

## nmap-versions | command | Y2.1 Y2.2
title: Which services, which versions
ask: Check ports 22 and 443 on 10.0.4.12 and report the service versions.
parts: nmap ~ -sV ~ -p 22,443 ~ 10.0.4.12
or: nmap ~ -p 22,443 ~ -sV ~ 10.0.4.12
extra: -sn :: It only finds hosts and skips the ports. ~ -p- :: It checks every port, and only two were asked for.
why: -p picks the ports, and -sV asks each open one for its version.
refs: Nmap Reference Guide
src: cysa 2.1

## finding-types | match | Y2.2
title: Four kinds of result
ask: Match each result with its name.
- The scanner reports a flaw, and it is there :: True positive
- The scanner reports a flaw that does not exist :: False positive
- The scanner misses a real flaw :: False negative
- The scanner reports nothing, and nothing is wrong :: True negative
why: Positive means that the tool reported something. True means that the tool was right.
src: cysa 2.2

## vuln-names | match | Y2.2
title: IDs, catalogs and names
ask: Match each job with the right reference.
- A unique ID for one publicly known vulnerability :: CVE
- A catalog of types of software weaknesses :: CWE
- A standard naming scheme for products and versions :: CPE
- A repository that adds scores and affected products :: NVD
why: CVE names the flaw, CWE the type of weakness and CPE the product. The NVD brings them together.
src: cysa 2.2

## backport-check | policy | Y2.2
title: Old version, new patch
ask: The scan flags a web server as outdated because of its banner. The admin says the vendor patched it. What do you do?
* Check the installed package and the vendor's notes :: That is direct proof of the patch level.
- Close the finding, because the admin said so :: A claim is not evidence.
- Report it as critical anyway :: The banner alone can be misleading.
- Hide the banner so the scanner stops complaining :: That hides the sign and proves nothing.
why: Version checks can be misleading when a patch was backported. Validate on the host or rescan with credentials.
src: cysa 2.2

## scan-findings-read | log | Y2.2
title: What the scan really found
ask: Mark every finding that is backed by evidence from the host itself.
* web-02: package openssl 3.0.1 installed, fixed in 3.0.7 (credentialed check) :: The scanner read the package list.
- web-03: Apache may be outdated (banner only) :: A banner can be changed, or the patch backported.
* db-01: signed in with the default password during the check :: The login worked, which is proof.
- app-05: host did not answer, assumed vulnerable :: No reply is not evidence.
* file-01: SMBv1 enabled (read from the registry) :: The setting was read directly.
why: Credentialed checks and working proof beat guesses from banners. Validate the others before you report them.
src: cysa 2.2

## validate-steps | sequence | Y2.2
title: Is this finding real?
ask: Put the check of one doubtful finding in order.
1. Read the evidence that the scanner recorded
2. Look at the patch level and settings on the host
3. Rescan with credentials
4. Mark it as real or false, with the reason
5. Rank it if it is real
why: Start with what you have, confirm it on the host, and only then rank it.
src: cysa 2.2

## port-word | fill | Y2.2 Y2.1
title: No answer at all
ask: A probe gets no reply because a firewall drops it. Which state does the scanner show?
text: 3389/tcp ___ ms-wbt-server
accept: filtered
hint: Starts with F, 8 characters
why: Open answers, closed refuses, and filtered means that something blocks the probe.
refs: Nmap Reference Guide
src: cysa 2.2

## cvss-word | fill | Y2.3
title: Name the rating
ask: A flaw scores 8.1 in CVSS. Which rating is that?
text: CVSS 8.1 = ___
accept: High
hint: One word
why: High runs from 7.0 to 8.9. Critical starts at 9.0.
refs: FIRST CVSS v4.0
src: cysa 2.3

## rank-sources | match | Y2.3
title: What each source tells you
ask: Match each question with the source that answers it.
- How severe is it? :: CVSS
- How likely is it to be exploited soon? :: EPSS
- Is it being exploited already? :: CISA KEV catalog
- Should we track it or act now? :: SSVC
why: Severity, probability, proof and decision are four different questions.
src: cysa 2.3

## no-patch-yet | policy | Y2.3
title: No patch for two weeks
ask: A flaw in your public web app is being exploited. The vendor needs two weeks. Pick every sensible step.
* Block the attack pattern with a WAF rule :: Virtual patching blocks exploitation until a real patch is installed.
* Add extra monitoring on that server :: A compensating control when a direct fix is not possible.
- Wait for the patch :: Two weeks is a long time under attack.
- Accept the risk yourself :: Only management can formally accept it.
why: Compensating controls hold the line. The flaw is still there, so the patch stays on the list.
src: cysa 2.3

## fix-blockers | log | Y2.3 Y4.1
title: Why is it still open?
ask: Mark every note that names an inhibitor to remediation.
* The vendor no longer provides patches for this version :: A legacy system.
* The contract allows changes only in July :: An agreement restricts when systems can be changed.
- Patch tested on Monday, no problems found :: Progress, not a blocker.
* The billing screen breaks after the update :: Degraded functionality.
- Rescan confirms that the flaw is closed :: Done.
why: Legacy systems, contracts and broken functions all delay a fix. Each one needs a different person to solve it.
src: cysa 2.3

## build-ticket | command | Y2.3 Y4.1
title: A ticket people can act on
ask: Build a remediation ticket for the server team.
parts: Install the vendor update on vpn-01 ~ because the flaw is in the KEV catalog ~ owner: network team ~ due Friday 18:00 ~ close after a clean rescan
extra: as soon as possible :: Give a date, or nobody can be late. ~ owner: everyone :: When everyone owns it, nobody does.
why: What, why, who, when and how to prove it. Verification is part of the ticket.
src: cysa 2.3; cysa 4.1

## control-functions | match | Y2.4
title: What does the control do?
ask: Match each safeguard with its function.
- A sign that says "Cameras in use" :: Deterrent
- A login that blocks unknown devices :: Preventive
- An alert on a new admin account :: Detective
- A restore from backup :: Corrective
why: Control types describe the function: discourage, stop, notice or repair.
src: cysa 2.4

## risk-before-after | map | Y2.4
title: Before or after?
ask: Which term is this?
clue: MFA and backups are in place. The board discusses the chance of loss that remains.
from: situation
* Residual risk :: It remains after controls are applied.
- Inherent risk :: It exists before controls.
- Risk appetite :: It is how much risk the organization wants to take overall.
- Risk transfer :: It moves the cost to someone else, such as an insurer.
why: Controls lower the inherent risk. What is left is the residual risk.
src: cysa 2.4

## ale-cysa | fill | Y2.4
title: What does it cost a year?
ask: One phishing loss costs $5,000. It is expected 4 times a year. Work out the ALE.
text: ALE = $5,000 x 4 = $___
accept: 20000; 20,000; $20,000
hint: A number
why: ALE = SLE x ARO. The loss from one event times the yearly rate: 5,000 x 4 = 20,000.
src: cysa 2.4

## vm-cycle | sequence | Y2.4
title: The cycle that never ends
ask: Put the vulnerability management lifecycle in order.
1. Discover assets
2. Scan
3. Analyze and prioritize
4. Report
5. Remediate
6. Verify
why: You cannot scan what you do not know exists, and a fix counts only after it is verified. Then the cycle repeats.
src: cysa 2.4

## who-accepts | policy | Y2.4 Y4.1
title: Who signs?
ask: A risk cannot be fixed this year. What makes the acceptance valid?
* Management's written approval with a review date :: Risk acceptance needs documented approval and a date.
- An analyst's note in the scan tool :: The analyst does not own the risk.
- No reply to three emails :: Silence is not approval.
- A lower score in the report :: Changing the number does not change the risk.
why: Record who accepted it, why, what compensating controls exist and when it will be reviewed.
src: cysa 2.3; cysa 4.1

## stage-match | match | Y3.1
title: Which stage of the chain?
ask: Match each action with its stage in the Cyber Kill Chain.
- Building a booby-trapped invoice :: Weaponization
- Sending it to 40 people :: Delivery
- Malware adds a service that starts at boot :: Installation
- The malware asks a server for orders :: Command and control
why: The stages follow the attacker. Breaking the chain early stops the attack.
src: cysa 3.1

## pain-order | sequence | Y3.1 Y1.4
title: Easy to change, hard to change
ask: Order these indicators from the easiest for an attacker to change to the hardest.
1. Hash values
2. IP addresses
3. Domain names
4. Tools
5. TTPs
why: One changed byte gives a new hash. A new way of working takes months to learn, so detecting TTPs hurts the most.
refs: David Bianco, The Pyramid of Pain
src: cysa 3.1

## diamond-spot | policy | Y3.1
title: One corner of the diamond
ask: You found the attacker's domain and server address. Which feature of the Diamond Model is that?
* Infrastructure :: The systems and addresses that the attacker uses.
- Capability :: That is the malware or method.
- Adversary :: That is the person or group.
- Victim :: That is the target.
why: The four features are linked. From the infrastructure you can pivot to other victims and other tools.
src: cysa 3.1

## technique-tags | log | Y3.1
title: Check the tags
ask: A colleague tagged alerts with ATT&CK. Mark every tag that names a technique and not a tactic.
* PowerShell ran a script: T1059.001 :: A sub-technique of Command and Scripting Interpreter.
- New startup entry: Persistence :: That is a tactic, the attacker's goal.
* Mail with a harmful link: T1566.002 :: A sub-technique of Phishing.
- Hopped to a second server: Lateral movement :: That is a tactic.
* Passwords read from memory: T1003.001 :: A sub-technique of OS Credential Dumping.
why: A tactic is the goal. A technique is how the goal is achieved, and it has an ID that starts with T.
refs: MITRE ATT&CK
src: cysa 3.1

## build-mapping | command | Y3.1
title: Describe it in ATT&CK
ask: Build the sentence from the attacker's goal down to what was seen.
parts: For persistence ~ the attacker used a scheduled task ~ technique T1053.005 ~ named "Updater", running hourly
extra: tactic T1053.005 :: That ID belongs to a technique. ~ probably a well-known group :: One technique does not identify an actor.
why: Tactic, technique, ID and procedure: why, how, the reference and the exact use.
refs: MITRE ATT&CK T1053.005
src: cysa 3.1

## impact-types | match | Y3.2
title: Three ways to rate an incident
ask: Match each question with its rating.
- Can customers still order? :: Functional impact
- Was personal data copied? :: Information impact
- How long will the repair take? :: Recoverability
why: Services, data and effort to recover are rated separately, because one can be bad while the others are fine.
refs: NIST SP 800-61
src: cysa 3.2

## event-or-incident | log | Y3.2
title: Event or incident?
ask: Mark every line that should be treated as an incident.
- User signs in at 08:02 from the office :: A normal event.
* Antivirus switched off by an unknown admin account :: It threatens security policy.
- Printer runs out of paper :: An event with no security meaning.
* 300 files renamed to .locked within one minute :: It looks like ransomware.
- Scheduled backup finished :: A normal event.
why: An event is any observable occurrence. An incident violates or threatens security policy.
src: cysa 3.2

## contain-choice | policy | Y3.2
title: Contain or wait?
ask: You found one infected server, and the attacker is moving fast. What should weigh on the containment choice? Pick every correct one.
* Preserving evidence :: Containment should not destroy it.
* Protecting critical services :: Cutting them off has a cost.
* Whether the attacker will notice :: They may hide or destroy data.
- Who is to blame :: That does not help to stop the spread.
why: Weigh evidence, services, the attacker's speed and whether containing will alert them.
src: cysa 3.2

## recover-order | sequence | Y3.2
title: Back to normal, safely
ask: Put the return of a compromised server in order.
1. Close the entry point
2. Rebuild it from a clean image
3. Restore data from a known-clean backup
4. Validate that it works and is secure
5. Return it to production in stages
6. Monitor it closely
why: Remove the cause first. Then restore, validate and watch.
src: cysa 3.2

## rto-rpo | fill | Y3.2
title: How much can we lose?
ask: Backups run every 4 hours, because the business can lose 4 hours of data at most. Which objective is that?
text: ___ = 4 hours of data
accept: RPO; Recovery point objective
hint: Three letters
why: RPO is how much data loss is acceptable. RTO is how fast a system must be back.
src: cysa 3.2

## build-first-note | command | Y3.2 Y4.2
title: The first note
ask: Build an initial notification from confirmed facts.
parts: Confirmed at 10:20: ~ ransomware on two file servers ~ Both are isolated ~ R. Diaz leads the response ~ Next update at 12:00
extra: probably an angry ex-employee :: That is speculation. ~ everything is under control :: It says nothing that can be checked.
why: Say what is confirmed, what was done, who leads and when the next update comes.
src: cysa 4.2; cysa 3.2

## static-or-dynamic | map | Y3.3
title: How was it studied?
ask: Which method is this?
clue: The analyst runs the file in a closed test machine and notes that it calls a server.
from: situation
* Dynamic malware analysis :: It runs the file to observe its behavior.
- Static malware analysis :: It examines the file without running it.
- Memory acquisition :: It captures RAM from a live system.
- Forensic image :: It is a bit-for-bit copy of a drive.
why: Running the sample is dynamic. Reading it without running it is static.
src: cysa 3.3

## custody-gaps | log | Y3.3
title: Would this hold up in court?
ask: Mark every step that weakens the evidence.
- 09:10 Disk removed, hash recorded, bag sealed by L. Tan :: Recorded, sealed and named.
* 09:40 Original disk opened on the analyst's own laptop :: Work is done on the copy, and with a write blocker.
- 10:15 Image made with a write blocker, hash matches :: The original was not changed.
* 11:00 Disk left on a desk overnight :: Nobody can say who had access.
- 13:30 Handed to J. Cruz, both signed :: A complete handover.
why: Chain of custody records who handled evidence, when and why. A gap makes it doubtful.
src: cysa 3.3

## account-response | policy | Y3.3
title: The password is not enough
ask: A stolen account was used from abroad. You reset the password. What else must happen? Pick every correct one.
* Revoke its sessions and tokens :: An open session can survive a new password.
* Rotate the API keys it created :: Keys work without the password.
- Delete its mailbox :: That destroys evidence.
- Tell the user to pick a longer password next year :: That does not stop today's attacker.
why: Account response means resetting the account, revoking sessions, tokens and API keys, and rotating secrets.
src: cysa 3.3

## hash-check | command | Y3.3
title: Prove it is unchanged
ask: Calculate the SHA-256 hash of disk.img and save it to disk.sha256.
parts: sha256sum ~ disk.img ~ > ~ disk.sha256
extra: md5sum :: MD5 has known collisions, so use SHA-256. ~ < :: It reads from a file instead of writing one.
why: Calculate the hash at collection, save it, and compare it again later.
src: cysa 3.3

## why-chain | sequence | Y3.3 Y4.2
title: Ask why again
ask: Put this root cause analysis in order, from what was seen to the underlying reason.
1. Customer data was copied from the web server
2. The attacker used a known flaw in it
3. The server was never patched
4. It was missing from the scans
5. New servers are not added to the inventory
why: Fixing the server closes one hole. Fixing the inventory stops the next one.
src: cysa 3.3

## who-gets-what | match | Y4.1
title: The right report for each reader
ask: Match each reader with what they need most.
- Executives :: Risk and business impact in plain language
- The server team :: Affected assets, evidence and exact fix steps
- Auditors :: Proof of process and compliance
why: The same findings are presented differently to each audience.
src: cysa 4.1

## tlp-word | fill | Y4.1
title: No limits on sharing
ask: Which Traffic Light Protocol label means that there is no restriction on sharing?
text: TLP:___
accept: CLEAR
hint: Starts with C, 5 characters
why: RED is for named recipients only, then come AMBER and GREEN. CLEAR may be shared with anyone. It used to be called WHITE.
refs: FIRST Traffic Light Protocol 2.0
src: cysa 4.1

## escalate-now | log | Y4.1
title: Which ones go up?
ask: Mark every line that should trigger an escalation.
* Critical flaw on the VPN, exploited this week :: Active exploitation.
- Low finding on a test PC, due next month :: On time and minor.
* Third missed deadline for the payroll server :: Repeated missed deadlines.
- Medium finding fixed and rescanned :: Done.
* Owner refuses the patch because of the sale :: The business blocks the fix, so a leader must decide.
why: Critical findings, active exploitation, repeated missed deadlines and blocked fixes go to someone with more authority.
src: cysa 4.1

## remediate-math | fill | Y4.1
title: Average time to fix
ask: Three flaws took 4, 8 and 12 days to fix. Work out the mean time to remediate.
text: Mean time to remediate = ___ days
accept: 8; eight
hint: A number
why: Add the days and divide by the number of fixes: 24 / 3 = 8.
src: cysa 4.1

## report-loop | sequence | Y4.1
title: From finding to closed
ask: Put the life of one reported finding in order.
1. Report it with evidence and a rating
2. Assign an owner and a due date in the ticket
3. The owner applies the fix
4. Rescan to verify the fix
5. Report the result back to stakeholders
why: A finding is closed by a rescan and not by a promise. The people who asked then hear the result.
src: cysa 4.1

## incident-times | match | Y4.2
title: Which clock is running?
ask: Match each measure with what it covers.
- From the start of the incident until someone notices :: Mean time to detect
- From detection to response :: Mean time to respond
- Until the spread stops :: Mean time to contain
why: Each measure shows a different weak spot. State the definitions, because some teams use them differently.
src: cysa 4.2

## statement-check | log | Y4.2
title: Read it before it goes out
ask: Mark every sentence that should not be in a public statement.
- "We found unauthorized access on May 3." :: A confirmed fact.
* "It was probably a competitor." :: Speculation.
- "We have told the regulator." :: A fact that customers need.
* "Our intern R. Santos caused this." :: It blames a person and exposes a name.
- "We will post an update on Friday." :: It says what comes next.
why: Stick to confirmed facts, label assumptions, and avoid blame or speculation. Legal and PR review it before release.
src: cysa 4.2

## chat-compromised | policy | Y4.2 Y3.2
title: The attacker reads the chat
ask: The attacker controls an admin account in your company chat. How should the response team talk?
* On the phone bridge agreed in the plan :: A secure out-of-band channel.
- In a new private channel in the same chat :: An admin account may still see it.
- By company email :: It may be compromised as well.
- They should stop talking until it is fixed :: The response would stop too.
why: Use a separate, secure channel when normal email or chat may be compromised.
src: cysa 4.2
