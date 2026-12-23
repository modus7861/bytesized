## Inside the operations center | Y1.1
model: An analyst can only see what the design records. Identity, clocks and log sources decide what questions can be answered later.
flow: Systems create logs > Clocks are kept in step > Logs are shipped to one place > Fields are normalized > Rules look across them
trap: If two servers disagree on the time, the sequence of an attack can look backwards.
example: A sign-in seems to come after the file copy it caused. One server's clock is six minutes slow.
point: Learn the Windows events: 4624 success, 4625 failure, 4688 new process, 4720 new account, 1102 log cleared.
point: EDR covers devices, and XDR joins email, identity and cloud.
point: Service accounts often have too many rights and nobody watching them.
point: Cloud audit logs record actions on the account.
point: Protect logs from change, because attackers clean up.
src: cysa 1.1

## Reading malicious activity | Y1.2
model: Look for behavior that does not fit: the wrong time, the wrong place, the wrong parent process or a rhythm no person has.
flow: Regular timing: beaconing + Large upload at night: exfiltration + New sign-ins across many hosts: lateral movement + Office app starting a shell: malicious document + Built-in tools downloading: living off the land
trap: One odd event is a clue. Two sources that agree are a case.
example: Word starts PowerShell, which contacts a new address every 60 seconds. Together they are strong evidence.
point: An indicator of compromise is evidence left behind. An indicator of attack is behavior happening now.
point: Long random names and many text lookups suggest DNS tunneling.
point: An Office program that starts a shell is a strong sign.
point: New run keys, tasks or services suggest persistence.
point: Repeated push prompts point to MFA fatigue.
src: cysa 1.2

## The right tool | Y1.3
model: Start with the question. Who talked to whom? What ran? What was said? Is this domain new?
flow: SIEM: search across sources + EDR: what ran on the device + Packet analysis: what was sent + Whois: who registered it and when + Sandbox: what the file does
trap: A quiet sandbox run does not clear a file. Some malware waits.
example: A link looks odd. Whois shows it was registered yesterday, and the sandbox shows it asks for a password.
point: Wireshark has windows, tcpdump has commands and Zeek keeps records.
point: Signatures catch the known. Anomaly detection catches the unusual, with more false alarms.
point: UEBA learns what is normal for each user.
point: SPF, DKIM and DMARC results sit in the email headers.
point: Hash a file before you compare it with known malware.
src: cysa 1.3

## Intelligence and hunting | Y1.4
model: Intelligence tells you what to look for. Hunting goes and looks before any alarm rings.
flow: Form a hypothesis > Choose the data to test it > Search > Investigate what stands out > Turn the finding into a detection
trap: Hashes and addresses change fast. Behavior changes slowly, so hunt for behavior.
example: Hypothesis: someone is abusing remote tools. The search finds one used at 3 a.m. from a printer's subnet.
point: Strategic is for leaders, operational for campaigns, and tactical for detection.
point: Rate how sure you are of a source before you act on it.
point: A hunt starts from a question. An investigation starts from an alert.
point: A hunt succeeds even without a find if it leaves better detection.
point: Attack surface management keeps looking for assets you forgot.
src: cysa 1.4

## AI on the team | Y1.6
model: Treat AI output as a draft from a fast, confident new colleague. Useful, but check it.
flow: Choose an approved tool > Remove sensitive details > Ask > Check the answer against the evidence > Record who decided
trap: Instructions can hide inside the data that an AI reads. Limit what it is able to do.
example: A summary says an alert is harmless. The analyst opens the log and finds a line telling the assistant to say so.
point: A hallucination is a confident wrong answer.
point: Poisoning corrupts training. Prompt injection attacks the model in use.
point: Never paste client data into an unapproved tool.
point: High-impact actions keep a person in the loop.
point: Be able to explain why the tool made a decision.
src: cysa 1.6

## Choosing a scan | Y2.1
model: Pick by how fragile the target is and how deep you need to see.
flow: Credentialed: deep, needs an account + Uncredentialed: the outsider's view + Passive: listens only, safest + Agent: reports from the device itself + Container and code scans: before release
trap: Active scans can crash old industrial equipment. Listen first.
example: On a factory floor, passive discovery maps the devices without sending a single probe.
point: A credentialed scan finds more and gives fewer false positives.
point: Agents reach laptops that are away from the office.
point: Passive discovery is the safe start for industrial equipment.
point: Agree a window, because scans can slow or stop a system.

## Reading scan results | Y2.2
model: A report is a list of claims. Check the important ones before you act on them.
flow: Check that the scan covered everything > Remove duplicates > Verify the top findings by hand > Mark false positives with a reason > Rank what is left
trap: A clean report can mean the scan failed to sign in.
example: The tool says a library is old, but the vendor added the fix without changing the version. That is a false positive.
point: Check that the scan signed in before you trust a clean result.
point: Record why something is a false positive, so nobody checks it twice.
point: A false negative stays hidden, so compare tools and sources.

## Ranking and fixing | Y2.3
model: Severity says how bad. Likelihood says how soon. Context says how much it matters here.
flow: Start with severity > Add the chance of exploitation > Add exposure and asset value > Assign an owner and a deadline > Fix > Validate
trap: A high score on an isolated box can wait. A medium one under attack on the internet cannot.
example: CVSS 7.5 with a 92% chance of exploitation on the VPN goes first.
point: CVSS measures severity. EPSS estimates the chance of exploitation.
point: A flaw that is being exploited moves to the front.
point: Validate each fix with a rescan.

## Living with some risk | Y2.4
model: Not everything can be fixed now. What matters is that someone with authority knows, decides and sets an end date.
flow: Document the finding > Propose a compensating control > Get the risk owner's approval > Set an expiry date > Review again
trap: An exception with no end date is a forgotten risk.
example: A medical device cannot be updated until March. It is isolated, the exception is signed and the date is on the calendar.
point: An exception has a reason, an owner and an end date.
point: A compensating control lowers the risk while you wait.
point: Only the risk owner can accept the risk.

## Maps of an attack | Y3.1
model: The Kill Chain is a timeline. ATT&CK is a catalog. The Diamond Model is a set of relationships.
flow: Reconnaissance > Weaponization > Delivery > Exploitation > Installation > Command and control > Actions on objectives
trap: Tactic is the why. Technique is the how.
example: Phishing with a link maps to Delivery in the Kill Chain, and to Initial Access, T1566, in ATT&CK.
point: The earlier in the Kill Chain you stop an attack, the less it costs.
point: ATT&CK tactics are goals. Techniques are ways to reach them.
point: The Diamond Model links adversary, capability, infrastructure and victim.
point: Mapping detections to ATT&CK shows the gaps.

## Working the evidence | Y3.3
model: Collect what disappears first, keep a record of every hand it passes through, and escalate by rule and not by feeling.
flow: CPU registers and cache > Memory and network connections > Temporary files > Disk > Remote logs and backups
trap: Switching a computer off erases memory. Capture it first.
example: Memory shows an encryption key that never touched the disk. A shutdown would have lost it.
point: Collect memory before disk, because it disappears first.
point: Hash evidence when you collect it, and check the hash again later.
point: Every handover goes in the chain of custody.
point: Root cause explains how it was possible.

## Reporting vulnerabilities | Y4.1
model: Each reader needs one thing. Leaders need a decision, owners need a task, and engineers need detail.
flow: Lead with the business risk > Show the trend > List what is needed and from whom > Name what blocks the fix > Attach the technical detail
trap: Name the inhibitor. A delay caused by a contract is solved by a manager, not by an engineer.
example: Forty overdue patches come down to one supplier who must approve changes. The report asks leaders to call them.
point: Give leaders the risk and the decision, not the scan output.
point: Name what blocks the fix: a contract, an old system or a fear of downtime.
point: Trends show whether the program is improving.
point: Agree on service levels so that late has a clear meaning.

## Reporting incidents | Y4.2
model: A good incident report lets someone who was not there understand what happened, what was done and what must change.
flow: Summary for leaders > Timeline with sources > Impact and scope > Root cause > Actions with owners and dates
trap: Time to detect starts when the attack starts, not when the ticket opens.
example: Detection took 9 days and response 40 minutes. The team is fast once it sees something, so invest in seeing.
point: Say what happened, when, how far it went and what comes next.
point: Mean time to detect and mean time to respond measure different things.
point: Legal and communications teams decide what is said outside.
point: Lessons learned need owners and dates.
