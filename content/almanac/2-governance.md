## GRC | framework | C2.1
is: Managing governance, risk and compliance together instead of as separate efforts.
seen: One team keeps a single register that links business goals, threats and legal duties.
myth: GRC is a product you install.
truth: Tools can help, but GRC is a way of coordinating decisions, risks and obligations.
up: NIST CSF 2.0: Govern
src: cc 2.1

## Security governance | concept | C2.1 S5.1
is: How leadership sets direction for security and stays accountable for it.
seen: The board approves the security strategy and asks for a report each quarter.
myth: Governance is the daily running of security tools.
truth: That is management and operations. Governance sets direction and checks results.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Compliance | concept | C2.1 S5.4
is: Meeting the laws, contracts and standards that apply to you.
seen: A shop fills in a yearly questionnaire to keep the right to take card payments.
myth: A compliant organization is a secure one.
truth: Compliance shows that set requirements were met. Attackers are not limited to that list.
up: NIST CSF 2.0: Govern
src: cc 2.1; secplus 5.4

## NIST Cybersecurity Framework | framework | C2.1 S5.1
is: A voluntary framework built on six functions: Govern, Identify, Protect, Detect, Respond and Recover.
seen: A company groups all its security work under six headings, beginning with Govern.
myth: The NIST Cybersecurity Framework is a law that every company must follow.
truth: It is voluntary for most organizations, though some contracts and agencies require it.
src: cc 2.1

## Business continuity plan | process | C2.2 S3.4 S5.1 Y3.2
is: How the business keeps its key work going during a disruption.
seen: With the office flooded, staff take orders by phone from another site.
near: Disaster recovery plan
myth: Business continuity is about restoring servers.
truth: Restoring technology is disaster recovery. Continuity keeps the business working meanwhile.
up: NIST CSF 2.0: Recover
src: cc 2.2; cysa 3.2

## Disaster recovery plan | process | C2.2 S3.4 S5.1 Y3.2
is: How IT systems and data are restored after a major disruption.
seen: Engineers rebuild the failed data center from last night's copies.
near: Business continuity plan
myth: A recovery plan works as long as it is written down.
truth: Plans that are never tested often fail. Testing finds the gaps.
up: NIST CSF 2.0: Recover
src: secplus 5.1; cysa 3.2

## Business impact analysis | process | C2.2 S5.2
is: Finding which activities matter most and what losing them would cost over time.
seen: Managers rank services by how much an hour offline would hurt.
myth: A business impact analysis lists the ways an attacker could get in.
truth: It measures the effect of losing an activity, whatever the cause.
up: NIST CSF 2.0: Identify
src: cc 2.2; secplus 5.2; pentest 1.2

## RTO | concept | C2.2 S5.2 S3.4 Y3.2
is: Recovery time objective: how quickly a system must be working again.
seen: The booking system must be back within four hours of failing.
near: RPO
myth: RTO says how much data you can afford to lose.
truth: That is RPO. RTO is about time until the service is back.
up: NIST CSF 2.0: Recover
src: cc 2.2; secplus 3.4; cysa 3.2

## RPO | concept | C2.2 S5.2 S3.4 Y3.2
is: Recovery point objective: how much recent data you can afford to lose, measured in time.
seen: Copies are taken every hour because losing more than an hour of orders is unacceptable.
near: RTO
myth: A shorter RPO needs fewer backups.
truth: It needs more frequent ones, because less data may be lost between them.
up: NIST CSF 2.0: Recover
src: cc 2.2; secplus 3.4; cysa 3.2

## Security awareness training | control | C2.3 S5.6 P4.8
is: Teaching people to notice and report threats in their daily work.
seen: Staff take short lessons on spotting fake invoices and how to report them.
myth: One course at hiring is enough.
truth: Threats and habits change, so training is repeated and matched to each role.
up: NIST CSF 2.0: Protect
src: cc 2.3; secplus 5.6

## Phishing simulation | control | C2.3 S5.6
is: A harmless fake lure sent to staff to measure and teach.
seen: Clicking a link opens a friendly page saying this was a practice run.
myth: Its goal is to catch and punish the people who click.
truth: Its goal is to learn and to raise reporting. Punishment makes people hide mistakes.
up: NIST CSF 2.0: Protect
src: secplus 5.6

## Security culture | concept | C2.3 S5.6
is: Shared habits and attitudes that make secure behavior normal.
seen: A junior employee stops a director at the door to ask for a badge, and is thanked.
myth: Culture is set by posters and slogans.
truth: People copy what leaders do and what gets rewarded.
up: NIST CSF 2.0: Govern
src: cc 2.3

## Passphrase | control | C2.3 S4.6
is: A long secret made of several words, which is hard to guess and easy to remember.
seen: A user swaps an 8-character code for four unrelated words.
myth: A short password with symbols beats a long phrase of words.
truth: Length usually adds more strength than swapping letters for symbols.
up: NIST CSF 2.0: Protect

## Key risk indicator | concept | C2.4 S5.2
is: A measure that warns when a risk is rising.
seen: The count of overdue patches climbs for three months, before any incident.
near: Key performance indicator
myth: A key risk indicator reports how many incidents were handled last month.
truth: That looks back at performance. A risk indicator gives early warning.
up: NIST CSF 2.0: Govern
src: cc 2.4; secplus 5.2

## Key performance indicator | concept | C2.4 Y4.2
is: A measure of how well an activity is meeting its goal.
seen: A chart shows 96% of alerts were answered inside the target time.
near: Key risk indicator
myth: More indicators always give a clearer picture.
truth: A few that drive decisions beat dozens nobody acts on.
up: NIST CSF 2.0: Govern
src: cc 2.4

## Security dashboard | tool | C2.4 Y4.1
is: A live summary of key measures for a particular audience.
seen: Executives open one screen with five numbers and a trend for each.
myth: Every audience should see the same dashboard.
truth: Leaders need trends and business impact. Analysts need detail they can act on.
src: cc 2.4; cysa 4.1

## Trend analysis | process | C2.4 Y4.1
is: Comparing measures over time to see their direction.
seen: This quarter's click rate is set beside the last four quarters.
myth: One month's number is enough to judge a program.
truth: A single figure can be noise. Direction over time is more meaningful.
src: cc 2.4; cysa 4.1

## Risk register | tool | S5.2 C2.4 C1.2 Y2.4
is: A list of known risks with their owner, rating and treatment.
seen: Each line of a shared list names a threat, a score and a responsible person.
myth: Once a risk is on the register it has been dealt with.
truth: Listing it only records it. The owner still has to act and review.
up: NIST CSF 2.0: Identify
src: cc 1.2; secplus 5.2; cysa 2.4

## Annualized loss expectancy | concept | S5.2 Y2.4
is: Expected yearly cost of a risk: the loss from one event times how often it happens a year.
seen: A $10,000 outage expected twice a year is budgeted at $20,000.
myth: ALE is the cost of a single incident.
truth: That is single loss expectancy, SLE. ALE multiplies it by the yearly rate, ARO.
src: secplus 5.2; cysa 2.4

## Risk appetite | concept | S5.2 Y2.4
is: How much risk an organization is willing to take to reach its goals.
seen: A startup's leaders agree to move fast and accept some outages.
myth: Every organization should aim for zero risk.
truth: Zero risk is not achievable. Leaders choose a level that suits their goals.
up: NIST CSF 2.0: Govern
src: cc 1.2; secplus 5.2; cysa 2.4

## Data owner | concept | S5.1 S3.3 S4.2
is: The senior person accountable for a set of data and its classification.
seen: The head of HR decides who may see employee files.
near: Data custodian
myth: The database administrator owns the data because they run the server.
truth: They are the custodian. The owner is accountable and makes the decisions.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Data custodian | concept | S5.1 S4.2
is: The person who looks after data day to day, following the owner's rules.
seen: An engineer backs up the HR database and applies the access list they were given.
near: Data owner
myth: The custodian decides how data is classified.
truth: The owner decides. The custodian carries it out.
src: cc 2.1

## Vendor assessment | process | S5.3
is: Checking a supplier's security before and during a contract.
seen: A supplier completes a questionnaire and shares proof of its last test.
near: Due diligence
myth: A big supplier does not need checking.
truth: Size is no proof. Large suppliers are attractive targets and get breached too.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Service level agreement | concept | S5.3 P1.1
is: A contract that sets measurable service targets, such as uptime.
seen: A host promises 99.9% uptime and refunds customers when it misses.
myth: An SLA stops outages.
truth: It defines the target and the remedy. It does not prevent failure.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Non-disclosure agreement | concept | S5.3 P1.1
is: A contract to keep shared information confidential.
seen: Before seeing network diagrams, a consultant signs a promise not to share them.
myth: An NDA gives a tester permission to attack systems.
truth: It covers secrecy only. Permission needs a separate written authorization.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Right to audit | concept | S5.3 S5.5
is: A contract clause that lets a customer inspect a supplier's controls.
seen: A bank sends its own inspectors to a supplier because the contract allows it.
myth: Customers may always inspect a supplier they pay.
truth: Without the clause, the supplier can refuse.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Attestation | process | S5.5 S5.4
is: A formal statement, often by an independent party, that controls meet stated criteria.
seen: An accounting firm signs a report on a provider's controls for its customers to read.
myth: An attestation report guarantees there will be no breach.
truth: It gives an opinion on controls in a set scope and period. It does not promise the future.
up: NIST CSF 2.0: Govern
src: secplus 5.4

## Internal audit | process | S5.5
is: A review of controls by the organization's own independent team.
seen: Colleagues from another department check whether access reviews really happen.
near: External audit
myth: The team that runs a control is the best one to audit it.
truth: Auditors should be independent of what they check, even inside one organization.
up: NIST CSF 2.0: Govern
src: secplus 5.5

## External audit | process | S5.5
is: A review of controls by an outside party.
seen: A certification body spends a week on site before renewing a certificate.
near: Internal audit
myth: Passing an external audit means the internal one can stop.
truth: Internal reviews find problems earlier and keep controls working in between.
up: NIST CSF 2.0: Govern
src: secplus 5.5

## Penetration testing | process | S5.5 C5.5 Y2.1
is: An authorized, simulated attack that shows what a real attacker could achieve.
seen: With written permission, a hired team breaks in and reports how.
myth: A vulnerability scan and a penetration test are the same.
truth: A scan lists possible weaknesses. A test exploits them, within agreed limits, to show impact.
up: NIST CSF 2.0: Identify
src: cc 5.5; secplus 5.5; cysa 2.1

## Data privacy officer | concept | S5.4
is: The role that oversees how an organization follows data protection law.
seen: A named person answers a customer who asks what is stored about them.
myth: Privacy is entirely the IT team's job.
truth: It spans the whole organization. This role advises and monitors.

## Insider threat | attack | S2.1 S5.6 Y1.4
is: Harm caused by someone with legitimate access, on purpose or by accident.
seen: An employee who has resigned downloads the client list at midnight.
myth: Insider threats are always malicious.
truth: Many are careless mistakes, such as sending a file to the wrong person.
src: cc 5.2; secplus 2.1; cysa 1.4
