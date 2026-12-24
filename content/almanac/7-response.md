## Incident response plan | process | C5.3 S4.8 Y3.2
is: An agreed plan for who does what when a security incident happens.
seen: Within minutes, everyone knows who leads, who calls legal and who talks to customers.
near: Runbook
myth: You can write the plan during the first incident.
truth: Roles, contacts and authority have to be settled before the pressure starts.
up: NIST CSF 2.0: Respond
src: cc 5.3; secplus 4.8; cysa 3.2

## Tabletop exercise | process | C5.3 S4.8 Y3.2
is: Talking through a made-up incident to test a plan.
seen: Managers sit around a table and answer, "It is 6 p.m. and email is down. What now?"
myth: A tabletop exercise takes systems offline.
truth: It is a discussion. Nothing is touched.
up: NIST CSF 2.0: Respond
src: cc 5.3; secplus 4.8; cysa 3.2

## Containment | process | C5.3 S4.8 Y3.2
is: Limiting an incident so it cannot spread.
seen: An infected laptop is cut off from the network but left switched on.
near: Eradication; Recovery
myth: The first step with an infected machine is to wipe it.
truth: Isolate it first. Wiping destroys evidence and may not stop the spread.
up: NIST CSF 2.0: Respond
src: cc 5.3; secplus 4.8; cysa 3.2

## Eradication | process | S4.8 Y3.2
is: Removing the attacker's tools, accounts and way in.
seen: The malware is deleted, the rogue account removed and the hole patched.
near: Containment; Recovery
myth: Eradication means restoring service.
truth: That is recovery. Restore before removing the cause and the attacker returns.
up: NIST CSF 2.0: Respond
src: secplus 4.8; cysa 3.2

## Recovery | process | S4.8 Y3.2
is: Bringing systems back to normal and watching for the attacker's return.
seen: Clean servers go live again under close monitoring for two weeks.
near: Containment; Eradication; Disaster recovery plan
myth: Recovery ends the moment systems are switched on.
truth: They need to be watched, because attackers often come back.
up: NIST CSF 2.0: Recover
src: secplus 4.8; cysa 3.2

## Lessons learned | process | S4.8 Y4.2 C5.3
is: A review after an incident to improve before the next one.
seen: Two weeks later, the team meets to ask what slowed them down.
near: Root cause analysis
myth: Lessons learned is for finding out who is to blame.
truth: Blame makes people hide facts. The aim is to improve the process.
up: NIST CSF 2.0: Identify
src: cc 5.3; secplus 4.8; cysa 3.2; cysa 4.2

## Root cause analysis | process | S4.8 Y3.3 Y4.2
is: Finding the underlying reason an incident could happen.
seen: The team keeps asking why until it finds that no one owned the server.
near: Lessons learned
myth: The root cause is the malware that was found.
truth: The malware is what happened. The cause is why it could get in and run.
up: NIST CSF 2.0: Respond
src: secplus 4.8; pentest 1.2; cysa 3.3

## Chain of custody | process | S4.8 Y3.3
is: A record of who held evidence, when and why.
seen: Each time a drive changes hands, both people sign and note the time.
near: Order of volatility
myth: Chain of custody only matters for physical objects.
truth: Digital copies need it too, usually with a hash to show they are unchanged.
up: NIST CSF 2.0: Respond
src: secplus 4.8; cysa 3.3

## Order of volatility | concept | S4.8 Y3.3
is: Collecting evidence that disappears soonest first.
seen: Memory is captured before the computer is shut down and its disk copied.
near: Chain of custody
myth: Copy the hard disk first, because it holds the most data.
truth: Memory and connections vanish at power-off. The disk will still be there.
up: NIST CSF 2.0: Respond
src: secplus 4.8; cysa 3.3

## Legal hold | process | S4.8 Y3.3
is: An order to preserve information that may be needed in a legal case.
seen: Automatic deletion of a team's mail is switched off after a lawsuit is filed.
near: Data retention
myth: The normal deletion schedule continues during a lawsuit.
truth: A hold overrides the schedule until it is lifted.
up: NIST CSF 2.0: Respond
src: secplus 4.8; cysa 3.3

## Escalation | process | Y3.3 P1.2 Y4.1
is: Passing an issue to someone with more authority or skill, by agreed rules.
seen: An analyst sees customer data leaving and phones the incident lead at once.
myth: Escalating too early is a sign of a weak analyst.
truth: Agreed triggers exist so that nobody has to guess, and waiting usually costs more.
up: NIST CSF 2.0: Respond
src: pentest 1.2; cysa 3.3

## Alert triage | process | Y3.3 C5.2 S4.4
is: Quickly sorting alerts by urgency and credibility.
seen: Of 60 new alarms, the one on the payment server is opened first.
near: Alert tuning
myth: Alerts should be handled in the order they arrive.
truth: The likely harm decides. A new alert on a key system goes first.
up: NIST CSF 2.0: Respond
src: cysa 1.3

## MITRE ATT&CK | framework | Y3.1 P1.3 C5.2 Y1.4
is: A public knowledge base of attacker tactics and techniques seen in real attacks.
seen: A report tags a stolen-password sign-in as T1078, Valid Accounts.
near: Cyber Kill Chain; Diamond Model
myth: An attack has to pass through every ATT&CK tactic in order.
truth: The tactics are a catalog. Real attacks skip, repeat and reorder them.
src: cc 5.2; cysa 1.4; pentest 1.3; cysa 3.1

## Cyber Kill Chain | framework | Y3.1 C5.2
is: Seven stages of an intrusion, from reconnaissance to actions on objectives.
seen: An analyst notes the attack was stopped at Delivery, before Exploitation.
near: MITRE ATT&CK; Diamond Model
myth: The Kill Chain describes insider attacks well.
truth: It was built around outside intrusion with malware. Insiders skip most of its stages.
src: cc 5.2; cysa 1.4; cysa 3.1

## Diamond Model | framework | Y3.1
is: Relates four features of an event: adversary, capability, infrastructure and victim.
seen: Starting from one server address, an analyst links two attacks to the same group.
near: MITRE ATT&CK; Cyber Kill Chain
myth: The Diamond Model lists attack stages in order.
truth: It maps relationships. Stages belong to models such as the Kill Chain.
src: cysa 1.4; cysa 3.1

## Tactic | concept | Y3.1
is: The attacker's goal at one point in an attack, such as persistence.
seen: A matrix has column headings such as Initial Access and Exfiltration.
near: Technique
myth: A tactic is the specific method used, such as phishing.
truth: That is a technique. The tactic is the reason for it.
src: cysa 3.1

## Technique | concept | Y3.1
is: How the goal is achieved, such as a scheduled task for persistence. Each one has an ID.
seen: Under the heading Persistence, one cell reads Scheduled Task.
near: Tactic
myth: Each technique serves only one goal.
truth: Some serve several. A scheduled task can give execution, persistence and higher rights.
src: cysa 3.1

## Mean time to detect | concept | Y4.2 S4.4 Y1.5
is: The average time from the start of an incident until it is noticed.
seen: On average, intrusions were found 9 days after they began.
near: Mean time to respond
myth: Mean time to detect counts from when the analyst opens the ticket.
truth: It counts from when the incident began, which is often much earlier.
up: NIST CSF 2.0: Detect
src: cysa 1.5; cysa 4.2

## Mean time to respond | concept | Y4.2 Y1.5
is: Average time from detection to response. State the definition you use, because some teams mean the full fix.
seen: Once an alarm fires, the team takes 40 minutes on average to contain the problem.
near: Mean time to detect
myth: A low response time means the program is healthy.
truth: Not by itself. Incidents may still go unnoticed for weeks.
up: NIST CSF 2.0: Respond
src: cysa 1.5; cysa 4.2

## Executive summary | concept | Y4.1 Y4.2 P1.4
is: A short, plain account of what matters for people who make decisions.
seen: The first page says what happened, what it cost and what to decide, with no jargon.
near: Technical findings
myth: An executive summary should list every tool and command used.
truth: Those belong in the technical section. Leaders need impact and choices.
src: pentest 1.4; rc 7.1; cysa 4.1

## Incident timeline | concept | Y4.2 Y3.3
is: The events of an incident in order, with times and sources, recorded from the start.
seen: A table runs from the first bad sign-in at 02:11 to containment at 05:40.
near: Attack narrative
myth: A timeline can be written from memory after the incident.
truth: Memory drifts. Entries should cite logs and be recorded as you go.
up: NIST CSF 2.0: Respond
src: cysa 4.2

## Stakeholder communication | process | Y4.1 Y4.2 P1.2
is: Giving each group the information it needs, at the right time, through an agreed channel.
seen: Customers get one clear notice while engineers get the technical details.
near: Escalation; Executive summary
myth: During an incident, everyone should get every detail.
truth: Share by need. Loose details can tip off the attacker or cause legal trouble.
up: NIST CSF 2.0: Respond
src: pentest 1.2; cysa 4.1

## Breach notification | process | S5.4 Y4.2 C1.3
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

## Red team | concept | C5.5 S5.5
is: People who play the attacker to test defenses.
seen: A hired group tries to reach the vault without telling the guards.
near: Penetration testing; Purple team; Blue team
myth: A red team's job is to list every vulnerability.
truth: It pursues a goal the way an attacker would, to test detection and response.
src: cc 5.5; rc 1.2

## Blue team | concept | C5.5
is: People who defend, by watching, detecting and responding.
seen: Analysts spot the exercise within an hour and cut off the intruder.
near: Red team; Purple team
myth: The blue team only works during exercises.
truth: It defends every day. Exercises test how well.
src: cc 5.5

## Purple team | concept | C5.5
is: Attackers and defenders working together to improve detection.
seen: After each simulated attack, both sides sit down and fix the missed alert.
near: Red team; Blue team
myth: A purple team is a third group that referees.
truth: It is a way of working together, not a separate side.
src: cc 5.5; rc 1.2
