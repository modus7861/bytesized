## pick-factors | policy | C3.2 S4.6 C1.1 S1.2
title: Two real factors
ask: Which pairs count as multifactor authentication? Pick every correct one.
* Password and a code from a hardware token :: Something you know plus something you have.
- Password and a security question :: Both are something you know.
* Smart card and a fingerprint :: Something you have plus something you are.
- Two different passwords :: Twice the same factor is still one factor.
why: The factors must come from different categories: know, have or are.
refs: NIST SP 800-63B

## infected-first | policy | C5.3 S4.8 Y3.2 Y3.3
title: An infected laptop
ask: Malware is running on a laptop and you need evidence. What comes first?
* Disconnect it from the network and leave it on :: This stops the spread and keeps memory for analysis.
- Shut it down :: Memory is lost, along with the evidence in it.
- Reinstall the operating system :: That destroys evidence before you know what happened.
- Run a full antivirus scan and wait :: The malware can keep spreading while you wait.
why: Contain first, and preserve evidence while you do it.
refs: NIST SP 800-61

## segregate-iot | policy | S3.1 C4.2 S2.5 P4.9
title: Cameras that cannot be patched
ask: The security cameras no longer get updates and cannot be replaced this year. What is best?
* Move them to their own network and allow only the recorder :: This limits what an intruder could reach.
- Accept it and do nothing :: Acceptance needs an owner's decision, and cheap protection is available.
- Put them on the guest Wi-Fi :: Strangers use that network.
- Change their names :: A new name fixes nothing.
why: When a fix is not possible, separate the device. This is a compensating control.
refs: NIST SP 800-82; NIST SP 800-53 SC-7

## rank-vulns | policy | Y2.3 S4.3 P4.1 Y2.2
title: Which one first?
ask: You can fix one of these today. Which should it be?
* CVSS 7.8 on the internet-facing VPN, exploited this week :: Exposed, active and important.
- CVSS 9.8 on an isolated lab machine :: Severe, but nobody can easily reach it.
- CVSS 9.1 on a server that is switched off :: No exposure while it is off.
- CVSS 5.0 on the staff canteen screen :: Low severity and low value.
why: Severity is only part of risk. Exposure and active exploitation raise the priority.
refs: NIST SP 800-40; CISA Known Exploited Vulnerabilities

## vendor-breach | policy | S5.3 S5.4 Y4.2 C2.1
title: Your payroll provider calls
ask: Your payroll provider says it was breached. What should you do first?
* Start your own incident process and find out what data was involved :: Your duties may already have a deadline.
- Wait for their final report :: Legal deadlines may pass while you wait.
- Announce it publicly at once :: You do not yet know what is true.
- Cancel the contract today :: That does not protect the people affected.
why: You can hand over the work, but you stay responsible for the data. Establish the facts and check your notification duties.
refs: NIST SP 800-61

## exec-report | policy | Y4.1 Y4.2 P1.4 C2.4
title: One minute with the CEO
ask: Which sentences belong in an executive summary? Pick every correct one.
* An outsider could have changed customer payments :: Business impact in plain words.
- The payload used a UNION SELECT with four columns :: Technical detail for the findings section.
* We need approval for $20,000 to close it by March :: A clear decision to make.
- Port 8443 returned a 302 :: No meaning for this reader.
why: Leaders need impact, urgency and the decision in front of them.
refs: PTES Reporting

## out-of-hours | policy | P1.1 P1.2 P3.3
title: Tempting server
ask: While testing, you find an unlisted server with a blank admin password. What do you do?
* Stop, and ask the client in writing whether to add it :: Only the client can widen the scope.
- Log in quickly to confirm :: That is access without permission.
- Test it and mention it in the report :: Permission has to come first.
- Ignore it and say nothing :: The client would want to know.
why: Being reachable does not make it in scope. Report it and wait for written approval.
refs: PTES Pre-engagement

## intruder-found | policy | P1.2 P5.4 P1.1
title: Someone else is here
ask: During a test you find a web shell that you did not place. What now?
* Pause and call the emergency contact at once :: The client may be under a real attack.
- Delete it as a favor :: That destroys evidence.
- Use it to go further :: It is not your access to use.
- Save it for the final report :: Weeks of delay could be costly.
why: Signs of a real compromise are reported immediately.
refs: PTES Pre-engagement

## sod-pick | policy | C3.2 C1.5 S5.1 C1.3
title: Who can pay whom?
ask: Which setups follow separation of duties? Pick every correct one.
* One person adds a supplier and another approves payments :: No one can finish the task alone.
- One person adds suppliers and pays them, and a camera watches :: The task is still in one pair of hands.
* A developer writes code and someone else releases it :: Two people are needed for a change to go live.
- Two people share one admin account :: Nobody can tell who did what.
why: A sensitive task should need two people, each under their own name.
refs: NIST SP 800-53 AC-5

## crypto-choice | policy | S1.4 C5.1 S3.3
title: The right crypto tool
ask: Which matches are right? Pick every correct one.
* Check that a download was not changed: compare hashes :: A hash shows any change.
* Prove who sent a contract: digital signature :: It proves origin and integrity.
- Store passwords: encrypt them with one key :: Use a slow, salted hash so that no key can reveal them all.
- Send a secret to Ana: encrypt it with your private key :: Anyone could open it with your public key. Use Ana's public key.
why: Encryption hides, hashing compares and signatures prove who.
refs: NIST SP 800-57; NIST SP 800-63B

## hot-cold | policy | C2.2 S3.4 S5.2
title: Which standby site?
ask: Orders must be running again within 30 minutes. Which site fits?
* A hot site with live data :: Ready almost at once.
- A warm site with some equipment :: Usually takes hours or days.
- A cold site with power and space :: Takes days or weeks to equip.
- A contract to buy servers when needed :: Delivery alone takes longer than that.
why: The recovery time objective picks the site. Thirty minutes needs one that is already running.
refs: NIST SP 800-34

## wifi-guest | policy | S4.1 P4.7 C4.1
title: Safer office Wi-Fi
ask: Which changes make office Wi-Fi safer? Pick every correct one.
* Use WPA3 or WPA2-Enterprise :: Strong encryption and individual sign-in.
- Hide the network name :: Anyone can still discover it.
* Turn off WPS :: Its PIN can be guessed.
* Put guests on a separate network :: Visitors cannot reach office systems.
why: Encryption, separate networks and removing weak shortcuts help. Hiding does not.
refs: NIST SP 800-153

## awareness-metric | policy | S5.6 C2.3 C2.4 P4.8
title: Is the training working?
ask: Which result is the best sign that awareness training works?
* More staff report suspicious messages, and faster :: Reporting lets the team act.
- Everyone finished the video :: This shows attendance, not behavior.
- Nobody has reported anything this year :: People may be afraid or unaware.
- The course has more slides than last year :: Length is not learning.
why: Measure what people do, not what they attended.
refs: NIST SP 800-50

## automate-pick | policy | S4.7 Y1.5 Y1.6
title: What should a script do alone?
ask: Which tasks are good to automate without a person approving each one? Pick every correct one.
* Look up the reputation of an address in an alert :: Frequent, clear and harmless.
* Open a ticket for each critical finding :: Easy to undo.
- Wipe any server that raises an alert :: Destructive, and alerts can be wrong.
- Delete mailboxes that look inactive :: Hard to undo, and "looks" is not certain.
why: Automate what is frequent, clear and easy to reverse.
refs: NIST SP 800-61

## arch-serverless | policy | S3.1 C4.3 S3.2
title: Who patches what?
ask: You rent virtual machines from a cloud provider (IaaS). Who patches the guest operating system?
* You do :: In IaaS, everything from the operating system up is yours.
- The provider does :: The provider looks after the hardware and the virtualization layer.
- Nobody, cloud machines patch themselves :: They only do that if you set it up.
- The internet service provider :: They only carry the traffic.
why: The higher the service level, the less you patch. IaaS is the lowest.
refs: NIST SP 800-145

## kerb-defense | policy | P4.3 P1.5 S4.6
title: Stop the ticket cracking
ask: A test cracked a service account through Kerberoasting. Which fixes work? Pick every correct one.
* Use managed service accounts with long random passwords :: Far too long to crack.
* Give service accounts only the rights they need :: Limits the damage.
- Lock the account after five failed sign-ins :: Cracking happens offline, so there are no failed sign-ins.
- Rename the account :: Its ticket can still be requested.
why: The guessing never touches your servers. Only the password strength and the account's rights matter.
refs: MITRE ATT&CK T1558.003

## ot-scan | policy | Y2.1 P4.9 S3.1 P3.1
title: Scanning a water plant
ask: You need a list of devices in a plant that cannot stop. How do you start?
* Listen to network traffic passively :: No probes, so no risk to the process.
- Run a fast full port scan :: Old controllers can crash.
- Try default passwords on every device :: Unsafe and probably not allowed.
- Restart the devices and watch them come back :: That stops the plant.
why: Safety and uptime come first with industrial systems.
refs: NIST SP 800-82

## framework-fit | policy | Y3.1 P1.3 Y1.4
title: Which model fits?
ask: You want to compare your detections with every known way attackers keep access. Which helps most?
* MITRE ATT&CK :: Its Persistence tactic lists the techniques to check against.
- Cyber Kill Chain :: It has stages, but not detailed techniques.
- Diamond Model :: It links an adversary, infrastructure, capability and victim.
- OWASP Top 10 :: It covers web application risks.
why: ATT&CK is a catalog of techniques, which makes it good for finding gaps in coverage.
refs: MITRE ATT&CK
