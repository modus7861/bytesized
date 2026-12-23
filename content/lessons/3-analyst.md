## Inside the operations center | Y1.1
model: An analyst can only see what the design records. Identity, clocks and log sources decide what questions can be answered later.
flow: Systems create logs > Clocks are kept in step > Logs are shipped to one place > Fields are normalized > Rules look across them
trap: If two servers disagree on the time, the sequence of an attack can look backwards.
example: A sign-in seems to come after the file copy it caused. One server's clock is six minutes slow.

## Reading malicious activity | Y1.2
model: Look for behavior that does not fit: the wrong time, the wrong place, the wrong parent process or a rhythm no person has.
flow: Regular timing: beaconing + Large upload at night: exfiltration + New sign-ins across many hosts: lateral movement + Office app starting a shell: malicious document + Built-in tools downloading: living off the land
trap: One odd event is a clue. Two sources that agree are a case.
example: Word starts PowerShell, which contacts a new address every 60 seconds. Together they are strong evidence.

## The right tool | Y1.3
model: Start with the question. Who talked to whom? What ran? What was said? Is this domain new?
flow: SIEM: search across sources + EDR: what ran on the device + Packet analysis: what was sent + Whois: who registered it and when + Sandbox: what the file does
trap: A quiet sandbox run does not clear a file. Some malware waits.
example: A link looks odd. Whois shows it was registered yesterday, and the sandbox shows it asks for a password.

## Intelligence and hunting | Y1.4
model: Intelligence tells you what to look for. Hunting goes and looks before any alarm rings.
flow: Form a hypothesis > Choose the data to test it > Search > Investigate what stands out > Turn the finding into a detection
trap: Hashes and addresses change fast. Behavior changes slowly, so hunt for behavior.
example: Hypothesis: someone is abusing remote tools. The search finds one used at 3 a.m. from a printer's subnet.

## AI on the team | Y1.6
model: Treat AI output as a draft from a fast, confident new colleague. Useful, but check it.
flow: Choose an approved tool > Remove sensitive details > Ask > Check the answer against the evidence > Record who decided
trap: Instructions can hide inside the data that an AI reads. Limit what it is able to do.
example: A summary says an alert is harmless. The analyst opens the log and finds a line telling the assistant to say so.

## Choosing a scan | Y2.1
model: Pick by how fragile the target is and how deep you need to see.
flow: Credentialed: deep, needs an account + Uncredentialed: the outsider's view + Passive: listens only, safest + Agent: reports from the device itself + Container and code scans: before release
trap: Active scans can crash old industrial equipment. Listen first.
example: On a factory floor, passive discovery maps the devices without sending a single probe.

## Reading scan results | Y2.2
model: A report is a list of claims. Check the important ones before you act on them.
flow: Check that the scan covered everything > Remove duplicates > Verify the top findings by hand > Mark false positives with a reason > Rank what is left
trap: A clean report can mean the scan failed to sign in.
example: The tool says a library is old, but the vendor added the fix without changing the version. That is a false positive.

## Ranking and fixing | Y2.3
model: Severity says how bad. Likelihood says how soon. Context says how much it matters here.
flow: Start with severity > Add the chance of exploitation > Add exposure and asset value > Assign an owner and a deadline > Fix > Validate
trap: A high score on an isolated box can wait. A medium one under attack on the internet cannot.
example: CVSS 7.5 with a 92% chance of exploitation on the VPN goes first.

## Living with some risk | Y2.4
model: Not everything can be fixed now. What matters is that someone with authority knows, decides and sets an end date.
flow: Document the finding > Propose a compensating control > Get the risk owner's approval > Set an expiry date > Review again
trap: An exception with no end date is a forgotten risk.
example: A medical device cannot be updated until March. It is isolated, the exception is signed and the date is on the calendar.

## Maps of an attack | Y3.1
model: The Kill Chain is a timeline. ATT&CK is a catalog. The Diamond Model is a set of relationships.
flow: Reconnaissance > Weaponization > Delivery > Exploitation > Installation > Command and control > Actions on objectives
trap: Tactic is the why. Technique is the how.
example: Phishing with a link maps to Delivery in the Kill Chain, and to Initial Access, T1566, in ATT&CK.

## Working the evidence | Y3.3
model: Collect what disappears first, keep a record of every hand it passes through, and escalate by rule and not by feeling.
flow: CPU registers and cache > Memory and network connections > Temporary files > Disk > Remote logs and backups
trap: Switching a computer off erases memory. Capture it first.
example: Memory shows an encryption key that never touched the disk. A shutdown would have lost it.

## Reporting vulnerabilities | Y4.1
model: Each reader needs one thing. Leaders need a decision, owners need a task, and engineers need detail.
flow: Lead with the business risk > Show the trend > List what is needed and from whom > Name what blocks the fix > Attach the technical detail
trap: Name the inhibitor. A delay caused by a contract is solved by a manager, not by an engineer.
example: Forty overdue patches come down to one supplier who must approve changes. The report asks leaders to call them.

## Reporting incidents | Y4.2
model: A good incident report lets someone who was not there understand what happened, what was done and what must change.
flow: Summary for leaders > Timeline with sources > Impact and scope > Root cause > Actions with owners and dates
trap: Time to detect starts when the attack starts, not when the ticket opens.
example: Detection took 9 days and response 40 minutes. The team is fast once it sees something, so invest in seeing.
