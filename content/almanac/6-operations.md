## SIEM | tool | S4.4 Y1.3 C5.2
is: A system that collects logs from many sources, links related events and raises alerts.
seen: A VPN sign-in from abroad and a door badge at home are tied together in one alert.
near: EDR; SOAR
myth: Installing a SIEM gives good detection right away.
truth: It needs the right log sources, tuned rules and people to act on alerts.
up: NIST CSF 2.0: Detect
src: cc 5.2; secplus 4.4; cysa 1.3

## Log aggregation | process | S4.4 S4.9 Y1.1 C5.2
is: Bringing logs from many systems into one place.
seen: An attacker wipes a server's records, but copies already sit elsewhere.
near: SIEM
myth: Logs are safest on the machine that made them.
truth: Whoever controls that machine can erase them. Send a copy away.
up: NIST CSF 2.0: Detect
src: secplus 4.4; cysa 1.1

## Alert tuning | process | S4.4 Y1.5
is: Adjusting detection rules to cut false alarms without missing real ones.
seen: A backup job that raised 300 alarms a night is excluded by name and time.
myth: Turning off a noisy rule is tuning.
truth: That creates a blind spot. Narrow the rule instead.
up: NIST CSF 2.0: Detect
src: secplus 4.4; cysa 1.5

## Data loss prevention | control | S4.4 S4.5
is: Tools that spot and stop sensitive data leaving.
seen: An email with 500 card numbers is held before it goes out.
myth: Data loss prevention is a kind of backup.
truth: It stops leaks. It does not restore lost files.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 4.4

## NetFlow | tool | S4.4 S4.9 Y1.2
is: Records of who talked to whom, when and how much, without the content.
seen: A summary shows one PC sent 40 GB to an unknown address at night.
near: Packet capture
myth: NetFlow records show what was inside the files that were sent.
truth: They hold only the facts of the connection. Content needs a packet capture.
up: NIST CSF 2.0: Detect
src: secplus 4.4; cysa 1.1

## Packet capture | tool | S4.9 Y1.3 P2.4
is: A recording of actual network traffic, including its content.
seen: An analyst rebuilds the file that was downloaded from recorded traffic.
near: NetFlow
myth: A packet capture lets you read all traffic, even encrypted.
truth: Encrypted content stays unreadable without the keys. You still see addresses and timing.
up: NIST CSF 2.0: Detect
src: secplus 4.9; cysa 1.3

## Endpoint log | concept | S4.9 Y1.2
is: Records from a computer itself, such as processes, sign-ins and file changes.
seen: The laptop's own records show Word starting PowerShell at 9:14.
near: Log aggregation
myth: Firewall logs show which program on a laptop made a connection.
truth: They usually show addresses and ports. The device's own records name the program.
src: secplus 4.9; cysa 1.1

## Metadata | concept | S4.9
is: Data about data, such as author, time, place or device.
seen: A leaked photo reveals where and when it was taken.
myth: Removing the visible text from a file removes all sensitive information.
truth: Hidden properties can still show the author, location or edit history.
src: secplus 4.9

## Intrusion prevention system | control | S4.5 Y1.1
is: A tool placed in the traffic path that blocks attacks it recognizes.
seen: A known exploit is dropped in transit before it reaches the server.
near: Firewall; Web application firewall; Intrusion detection system
myth: An IDS blocks attacks just like an IPS.
truth: An IDS only alerts. An IPS is in the path and can block.
up: NIST CSF 2.0: Protect
src: secplus 3.2; cysa 1.1

## Intrusion detection system | control | S4.5 Y1.3
is: A tool that watches traffic or hosts and raises an alert, without blocking.
seen: A copy of the traffic is examined, and staff are told about a suspicious scan.
near: Intrusion prevention system; SIEM; EDR
myth: An IDS slows traffic because everything passes through it.
truth: It usually watches a copy of the traffic, so it is not in the path.
up: NIST CSF 2.0: Detect
src: secplus 4.5; cysa 1.3

## EDR | tool | S4.5 Y1.3
is: Software on each device that records behavior, detects threats and can respond.
seen: A laptop is cut off from the network from a console seconds after odd behavior.
near: SIEM; Intrusion detection system
myth: EDR is just another name for signature antivirus.
truth: It watches behavior over time and lets a team investigate and respond.
up: NIST CSF 2.0: Detect
src: cc 5.2; secplus 4.5; cysa 1.3

## DMARC | protocol | S4.5 Y1.3
is: An email rule telling receivers what to do when SPF and DKIM checks fail.
seen: Fake mail using your company's domain is rejected by other providers.
myth: DMARC stops every phishing email.
truth: It protects against forged use of your exact domain, not look-alike domains.
up: NIST CSF 2.0: Protect
src: secplus 4.5; cysa 1.3

## Mobile device management | control | S4.1
is: Central control over phones and tablets, including settings and remote wipe.
seen: A lost phone is erased from the office within minutes.
myth: MDM is only useful when the company owns the phone.
truth: With personal phones, it can manage just a work area and wipe only that.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Vulnerability scan | process | S4.3 Y2.1 C5.5 P3.1
is: An automated check for known weaknesses.
seen: Overnight, a tool lists 40 machines missing a certain update.
near: Penetration testing
myth: A clean scan proves a system is secure.
truth: It covers only what the tool knows and can reach. New and logic flaws are missed.
up: NIST CSF 2.0: Identify
src: cc 5.5; secplus 4.3; cysa 2.1

## Credentialed scan | process | Y2.1 S4.3 P3.1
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

## CVSS | framework | S4.3 Y2.3 Y2.2 P4.1
is: A 0 to 10 score for how severe a vulnerability is.
seen: A flaw rated 9.8 can be used remotely with no sign-in.
near: EPSS; CVE
myth: Always fix the highest CVSS score first.
truth: Severity is not risk. Exposure, active use and the value of the system matter too.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 2.3

## EPSS | framework | Y2.3 P4.1
is: An estimate of how likely a vulnerability is to be exploited in the next 30 days.
seen: A team moves up a medium flaw because its chance of being attacked soon is 92%.
near: CVSS; CVE
myth: EPSS measures how much damage a flaw would do.
truth: It estimates likelihood. CVSS describes severity.
up: NIST CSF 2.0: Identify
src: cysa 2.3

## CVE | framework | S4.3 Y2.2 P4.1
is: A public identifier for one specific known vulnerability.
seen: Two different tools report the same flaw under the same number.
near: CVSS; EPSS
myth: Every weakness in your systems has a CVE number.
truth: Misconfigurations and flaws in your own software usually do not.
up: NIST CSF 2.0: Identify
src: secplus 4.3; cysa 2.2

## False positive | concept | Y2.2 S4.3 P3.2 Y1.3
is: An alert or finding that turns out not to be real.
seen: A tool reports an old version, but the vendor had already fixed it without changing the number.
near: False negative
myth: False positives are harmless.
truth: They waste time and teach people to ignore alerts.
src: secplus 4.3; rc 3.3; cysa 1.3; cysa 2.2

## False negative | concept | Y2.2 P3.2 Y1.3
is: A real problem that the tool failed to report.
seen: The report was clean, yet a tester found the flaw by hand.
near: False positive
myth: False negatives are less serious than false positives.
truth: They are often worse, because nobody knows there is a problem.
src: secplus 4.3; cysa 1.3; cysa 2.2

## Remediation validation | process | S4.3 Y2.3 P3.2
is: Checking that a fix worked, usually by testing again.
seen: After the patch, the same check is run and the finding is gone.
myth: A closed ticket means a vulnerability is fixed.
truth: Only a new test shows it. Patches fail or miss machines.
src: cysa 2.3

## Exception | process | Y2.4 S4.3 Y4.1
is: Documented approval to leave a finding unfixed for a set time.
seen: A medical device cannot be updated until March, so the owner signs off with an end date.
near: Risk acceptance; Compensating control
myth: An approved exception is permanent.
truth: It should have an owner, an end date and a safeguard meanwhile.
src: secplus 4.3; cysa 4.1; cysa 2.3

## Service level objective for patching | process | Y2.4 Y4.1
is: Target timeframes to fix each severity level, such as critical issues within days.
seen: Critical findings must be closed in 7 days and medium ones in 60.
near: Service level agreement
myth: All findings should share the same deadline.
truth: Deadlines by severity put effort where the risk is.
src: cysa 2.3

## Orchestration | process | S4.7 Y1.5
is: Connecting several tools and automated steps into one workflow.
seen: One alert opens a ticket, looks up the address and blocks it across three products.
near: Automation; SOAR
myth: Orchestration and automation are the same.
truth: Automation does one task by itself. Orchestration coordinates many.
src: secplus 4.7; cysa 1.5

## Automation | process | S4.7 Y1.5
is: Having a task done by software without a person.
seen: A script disables accounts every night for staff who left.
near: Orchestration; SOAR
myth: Any task can be automated with no downside.
truth: A wrong rule repeats its mistake at speed. Add guard rails and review.
src: secplus 4.7; cysa 1.5

## SOAR | tool | S4.7 Y1.5 Y1.3
is: A platform that runs response playbooks across security tools.
seen: A reported phishing email triggers a playbook that finds and removes every copy.
near: Orchestration; SIEM; Automation
myth: SOAR replaces analysts.
truth: It takes over routine steps so analysts can spend time on judgment.
up: NIST CSF 2.0: Respond
src: cc 5.2; secplus 4.7; cysa 1.3

## Guard rails | control | S4.7 Y1.6
is: Limits that keep an automated system from doing harm.
seen: A script may block addresses, but never those on a protected list.
near: Automation
myth: Guard rails defeat the purpose of automation.
truth: They let you trust it with more, because a mistake stays small.
src: secplus 4.7

## Runbook | process | Y1.5 Y3.2 C5.3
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
src: secplus 4.8; cysa 1.4

## Indicator of compromise | concept | Y1.4 Y1.2
is: A trace that suggests a system has been breached.
seen: A known malicious file hash turns up on a laptop.
near: Beaconing
myth: Indicators stay useful for years.
truth: Attackers change addresses and files quickly, so indicators age fast.
up: NIST CSF 2.0: Detect
src: cysa 1.2

## Beaconing | attack | Y1.2 P5.1
is: Malware calling home at regular intervals for instructions.
seen: One PC contacts the same address every 60 seconds, day and night.
near: Command and control; Indicator of compromise
myth: Small, regular connections are harmless because little data moves.
truth: Regular timing with no user present is a classic sign of a controlled machine.
up: MITRE ATT&CK: Command and Control
src: cysa 1.2

## Impossible travel | concept | Y1.2 S2.4
is: Two sign-ins from places too far apart for the time between them.
seen: An account signs in from Manila, then from Paris 20 minutes later.
myth: Impossible travel always proves an account is stolen.
truth: A VPN can cause it too. Check it before you act.
src: cc 3.3; secplus 2.4; cysa 1.2

## Whois lookup | tool | Y1.3 P2.1
is: A query that shows who registered a domain and when.
seen: A sign-in link points to a domain that was registered yesterday.
near: Certificate transparency log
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

## Time synchronization | control | Y1.1 S4.9 S4.4
is: Keeping clocks on all systems in agreement, usually with NTP.
seen: Events from three servers cannot be put in order because their clocks differ.
myth: Clock differences of a few minutes do not matter in an investigation.
truth: Attack steps can be seconds apart. A wrong order gives a wrong story.
src: secplus 4.4; cysa 1.1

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
near: Data loss prevention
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
