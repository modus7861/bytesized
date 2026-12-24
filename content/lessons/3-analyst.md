## Inside the operations center | Y1.1
model: An analyst cannot spot abnormal activity without knowing how the environment is built, who may access what, and what gets logged.
flow: Systems create logs > Clocks are kept in step > Logs are collected centrally > Fields are converted to a common format > Events are searched and correlated
trap: If two servers disagree on the time, the sequence of an attack can look backwards.
example: A sign-in seems to come after the file copy it caused. One server's clock is six minutes slow.
point: Segmentation splits a network into zones, so a compromise in one cannot spread freely to others.
point: Learn the Windows events: logon success (4624), logon failure (4625), new process (4688), account creation (4720) and audit log cleared (1102).
point: Service and machine accounts are often over-privileged and rarely reviewed, which makes them attractive to attackers.
point: NetFlow records who talked and how much, without packet contents. A packet capture is the full copy.
point: The provider secures the cloud itself. The customer secures its data, identities and configurations.
point: Logs are protected from tampering, because attackers clean up.
src: cysa 1.1

## Reading malicious activity | Y1.2
model: Compare what you see against a baseline of normal behavior. Look for the wrong time, the wrong place or the wrong parent process.
flow: Regular outbound connections: beaconing + Unexplained outbound spike: data exfiltration + Workstations talking to each other: lateral movement + Office spawning PowerShell: malicious document + Mass file renaming: ransomware
trap: One odd event is a clue. Two sources that agree are a case.
example: Word starts PowerShell, which contacts a new address every 60 seconds. Together they are strong evidence.
point: An indicator of compromise is evidence that a compromise has already happened. An indicator of attack is behavior in progress.
point: Very long or random-looking domain names and high query volume can mean DNS tunneling.
point: New scheduled tasks, Run keys or services let malware survive reboots.
point: Impossible travel means logins from locations too far apart for the time elapsed.
point: MFA fatigue is repeated push prompts meant to wear a user down.
point: A spoofed sender, a mismatched URL and urgency are signs of phishing.
src: cysa 1.2

## The right tool | Y1.3
model: Start with the question. Who talked to whom? What ran? What was said? Is this domain new?
flow: SIEM: collects, correlates and alerts on logs + EDR: monitors endpoints and can isolate a host + Packet analysis: shows what was sent + WHOIS: shows domain registration details + Sandbox: detonates a suspicious file in isolation
trap: A quiet sandbox run does not clear a file. Some malware waits.
example: A link looks odd. WHOIS shows it was registered yesterday, and the sandbox shows it asks for a password.
point: Wireshark is a GUI packet analyzer, tcpdump is a command-line capture tool, and Zeek produces rich logs.
point: Signature detection matches known patterns. Anomaly detection can catch unknown threats but produces more false positives.
point: UEBA uses baselining and machine learning to flag deviations in user or device behavior.
point: Email headers show the path, the sender and the SPF, DKIM and DMARC results.
point: Hash a file, then compare it with known-bad values.
point: Triage sorts alerts by severity, asset value and confidence.
src: cysa 1.3

## Intelligence and hunting | Y1.4
model: Intelligence is analyzed information that helps defenders make decisions. Hunting goes and looks, assuming a breach may already exist.
flow: Form a hypothesis > Collect and analyze data > Investigate findings > Respond or escalate > Feed results back into detection rules
trap: Hashes and addresses change fast. Behavior changes slowly, so hunt for behavior.
example: Hypothesis: someone is abusing remote tools. The search finds one used at 3 a.m. from a printer's subnet.
point: Strategic is for executives, operational covers campaigns and actor intent, and tactical covers TTPs and indicators.
point: Threat actors differ in motivation, resources and sophistication.
point: STIX describes threat information and TAXII transports it between systems.
point: Rate how reliable and credible a source is before you act on it.
point: A hunt pays off through tuned detection rules and closed visibility gaps, even when it finds no intruder.
src: cysa 1.4

## Less noise, faster response | Y1.5
model: Teams face high alert volumes and limited staff. Remove repetitive steps so analysts spend time on higher-impact work.
flow: Document the steps in a runbook > Tune the noisy alerts > Add context automatically > Automate the repeated task > Keep an approval for risky actions > Measure the result
trap: Over-automation can block legitimate activity or cause outages.
example: A script blocks bad addresses by itself, but asks an analyst before it disables a director's account.
point: Automation performs a task without manual effort. Orchestration coordinates multiple tools and steps into one workflow.
point: A playbook defines the response workflow for a scenario. A runbook contains the detailed steps for a specific task.
point: Enrichment adds the asset owner, IP reputation and user role to speed up triage.
point: Tuning adjusts rules and thresholds to reduce false positives and alert fatigue.
point: Mean time to detect and mean time to respond show whether process changes are working.
src: cysa 1.5

## AI on the team | Y1.6
model: Treat AI output as a draft from a fast, confident new colleague. Useful, but verify it against trusted data before acting on it.
flow: Choose an approved tool > Remove sensitive data > Ask > Verify the output > Record who decided
trap: Instructions can hide inside the data that an AI reads. Limit what it is able to do.
example: A summary says an alert is harmless. The analyst opens the log and finds a line telling the assistant to say so.
point: AI scores and groups alerts to reduce noise, and condenses large logs into readable summaries.
point: A hallucination is confident but incorrect output, which can send an investigation in the wrong direction.
point: Poisoning corrupts the training data or model. Prompt injection is crafted input that makes it ignore its instructions.
point: Sensitive logs entered into external AI services may be stored or exposed.
point: A person approves AI-driven decisions, especially for high-impact actions.
point: Attackers use AI too, for deepfakes and highly convincing phishing.
src: cysa 1.6

## Choosing a scan | Y2.1
model: The right method depends on the asset type, the environment and how much disruption the scan can cause.
flow: List the assets first > Set the scope and sensitivity > Agree a scan window > Run the scan with credentials where possible > Check that every segment was reached
trap: Active scans can crash fragile industrial equipment. Prefer passive monitoring there.
example: On a factory floor, a passive sensor maps the devices without sending a single probe.
point: A credentialed scan reads patch levels and configurations, with more accurate results and fewer false positives.
point: Agents work well for remote or roaming devices. Agentless scanning needs no installed software.
point: Internal scans show what a compromised host could reach. External scans show what is exposed to the public.
point: Firewalls between segments can block scanners, so place a sensor inside each one.
point: DAST tests a running web app. SAST reviews source code without running it. SCA finds known-vulnerable libraries.
point: An assessment identifies and reports weaknesses. A penetration test tries to exploit them to prove real impact.
src: cysa 2.1

## Reading scan results | Y2.2
model: Scanners produce long reports. Decide which findings are real, what they mean and which assets they affect.
flow: Check that the scan covered everything > Read the evidence for each finding > Check the host, its configuration and patch level > Mark false positives with a reason > Compare with earlier scans
trap: Banners can be misleading, because the patch may have been backported.
example: The tool says a library is old, but the vendor added the fix without changing the version. That is a false positive.
point: CVE is a unique ID for one publicly known vulnerability. CWE is a catalog of types of weaknesses.
point: CPE names products and versions. The NVD enriches CVE records with CVSS scores.
point: A false positive does not actually exist. A false negative is a real vulnerability that the scanner missed.
point: Credentialed scans and multiple tools reduce false negatives.
point: Open, closed and filtered show what a host exposes. Filtered usually means a firewall.
point: Compare results across scans to spot recurring or worsening issues.
src: cysa 2.2

## Ranking and fixing | Y2.3
model: Not every vulnerability can be fixed at once. Use severity, exploitability and business context to fix the riskiest first.
flow: Start with severity > Check for active exploitation > Add exposure and asset criticality > Assign an owner and a deadline > Test the fix, then deploy in stages > Rescan to confirm it is closed
trap: A high score on an isolated box can wait. A medium one under attack on the internet cannot.
example: CVSS 7.5 with a 92% chance of exploitation on the VPN goes first.
point: CVSS runs from 0 to 10: Low up to 3.9, Medium 4.0 to 6.9, High 7.0 to 8.9, Critical 9.0 to 10.0.
point: EPSS estimates the probability that a vulnerability will be exploited in the near future.
point: Anything in the CISA KEV catalog is actively exploited and usually jumps to the top of the queue.
point: SSVC is a decision tree that weighs exploitation status, impact and mission context.
point: Virtual patching blocks exploitation until a real patch is installed.
point: Legacy systems, downtime, contracts and unclear ownership delay fixes.
src: cysa 2.3

## Living with some risk | Y2.4
model: Risk is the likelihood that a threat exploits a vulnerability, combined with the impact if it does. Someone with authority decides how much is acceptable.
flow: Discover assets > Scan > Analyze and prioritize > Report > Remediate > Verify, then repeat
trap: An exception with no end date is a forgotten risk.
example: A medical device cannot be updated until March. It is isolated, the exception is signed and the date is on the calendar.
point: Technical, managerial, operational and physical describe how a safeguard is implemented.
point: Preventive, detective, corrective, deterrent, compensating and directive describe the function of a safeguard.
point: Inherent risk exists before controls. Residual risk remains after controls are applied.
point: Mitigate, transfer, accept or avoid. Those are the four responses.
point: ALE = SLE x ARO puts a yearly money value on a risk.
point: PCI DSS requires quarterly external scans by an approved scanning vendor.
src: cysa 2.4; cysa 2.3

## Maps of an attack | Y3.1
model: Frameworks give analysts a shared language for what an attacker did, where defenses failed and what to do next.
flow: Reconnaissance > Weaponization > Delivery > Exploitation > Installation > Command and control > Actions on objectives
trap: Tactic is the goal. Technique is how the goal is achieved.
example: Phishing with a link maps to Delivery in the Kill Chain, and to Initial Access, T1566, in ATT&CK.
point: Breaking the chain early stops the attack.
point: ATT&CK gives each technique an ID, such as T1059 for Command and Scripting Interpreter.
point: The Diamond Model has four features: adversary, capability, infrastructure and victim. Analysts pivot between them.
point: In the Pyramid of Pain, hash values are trivial to change, while TTPs are the hardest.
point: Map alerts to techniques to find detection gaps.
point: Older notes list 14 ATT&CK tactics. In 2026, Defense Evasion became Stealth and Defense Impairment, which makes 15.
src: cysa 3.1

## From alert to recovery | Y3.2
model: An event is any observable occurrence. An incident violates or threatens security policy. Prepare, find it, stop it, remove it, restore and learn.
flow: Preparation > Detection and analysis > Containment > Eradication > Recovery > Lessons learned
trap: Containing too early can alert the attacker, and too late lets the damage spread. Weigh both.
example: A server is restored before the stolen password is changed. The attacker returns the same night.
point: Rate an incident by functional impact, information impact and recoverability.
point: Short-term containment isolates a host or disables an account. Long-term containment keeps systems running while cleanup is prepared.
point: Eradication removes the cause: malware, persistence, the entry point and stolen credentials.
point: Recovery restores from known-clean backups and returns to production in stages, with close monitoring.
point: RTO is how fast a system must be back. RPO is how much data loss is acceptable.
point: Tabletop exercises test the plan before a real incident.
point: NIST's 2025 update of SP 800-61 maps this work to the Cybersecurity Framework. The phases above are still the common way to study it.
src: cysa 3.2

## Working the evidence | Y3.3
model: Collect the most short-lived data first, record who handled it, and escalate by rule and not by feeling.
flow: CPU registers and cache > Memory > Network state and running processes > Disk > Remote logs > Backups and archives
trap: Switching a computer off erases memory. Capture it first.
example: Memory shows an encryption key that never touched the disk. A shutdown would have lost it.
point: Chain of custody records who handled evidence, when and why.
point: Use a write blocker, make a bit-for-bit copy and work on the copy.
point: Hash the evidence before and after to prove it was not altered.
point: Functional escalation goes to a team with the right skills. Hierarchical escalation goes to higher management.
point: Disabling an account is not enough. Revoke its sessions, tokens and API keys too.
point: Static analysis examines a file without running it. Dynamic analysis runs it in a sandbox.
point: GDPR allows 72 hours to notify the regulator. The Philippine National Privacy Commission also expects quick notice, so check the current rules.
src: cysa 3.3

## Reporting vulnerabilities | Y4.1
model: Reports turn scan data into decisions. The same findings are presented differently to executives, managers and technical teams.
flow: Lead with the business risk > Show the trend > List what to fix first, who and by when > Name what blocks the fix > Attach evidence and exact fix steps
trap: A delay caused by a contract is solved by a manager, not by an engineer. Name the inhibitor.
example: Forty overdue patches come down to one supplier who must approve changes. The report asks leaders to call them.
point: Executives want risk and business impact in plain language. Technical teams need affected assets, evidence and exact fix steps.
point: Auditors need proof of process and compliance.
point: Track vulnerability age, mean time to remediate, scan coverage and recurrence rate.
point: Escalate critical findings, active exploitation and repeated missed deadlines.
point: Reports show how to attack the organization, so distribution is restricted. TLP labels say who may see them.
point: Rescan to verify fixes, then report the results back.
src: cysa 4.1

## Reporting incidents | Y4.2
model: A good incident report lets someone who was not there understand what happened, what was done and what must change.
flow: Summary > Timeline > Root cause > Impact > Response actions > Recommendations with owners
trap: Time to detect runs from the start of an incident, not from when the ticket opens.
example: Detection took 9 days and response 40 minutes. The team is fast once it sees something, so invest in seeing.
point: Stick to confirmed facts, label assumptions, and avoid blame or speculation.
point: A communication plan defines who must be told, by whom, how and when.
point: One designated spokesperson prevents conflicting messages, and legal reviews statements before release.
point: Use an out-of-band channel when normal email or chat may be compromised.
point: Dwell time is how long an attacker stays undetected in the environment.
point: Lessons learned end with action items that have owners and deadlines.
src: cysa 4.2
