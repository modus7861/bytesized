## Confidentiality | concept | S1.2
is: Only people who are allowed to see information can see it.
seen: A payroll spreadsheet is emailed to the whole company by mistake.
myth: Encrypting a file is enough to protect all three parts of the CIA triad.
truth: Encryption mainly protects confidentiality. Integrity and availability need hashes, access control and backups.
src: secplus 1.2

## Integrity | concept | S1.2
is: Assurance that information is correct and accurate, and that no one has altered it.
seen: The hash of a stored log no longer matches the one taken last night.
myth: Encrypted data cannot be tampered with.
truth: Encryption hides content. A hash or signature is what reveals a change.
src: secplus 1.2

## Availability | concept | S1.2
is: Systems and data are there when authorized people need them.
seen: Doctors cannot open patient records for three hours because the server room lost power.
myth: Availability is only an operations concern, not a security one.
truth: It is one third of the CIA triad. Denial of service and ransomware both attack it.
src: secplus 1.2

## Authentication | concept | S1.2
is: Verifying the identity or credentials of a user, device or system.
seen: A server shows its certificate before another server will talk to it.
myth: Only people authenticate.
truth: Systems do too, often with certificates or keys.
src: secplus 1.2

## Authorization | concept | S1.2 S4.6
is: Granting the permissions that a verified identity may use.
seen: A support agent can view an account but not change its credit limit.
myth: It comes before authentication.
truth: A system must know who you are before it decides what you may do.
src: secplus 1.2

## Accounting | concept | S1.2
is: Tracking the resources and actions of each identity.
seen: A RADIUS server records when a user connected and for how long.
myth: It deals with money.
truth: In security it means keeping a record of activity.
src: secplus 1.2

## Non-repudiation | concept | S1.2 S1.4
is: Proof that a sender performed an action or sent a message, so they cannot disown it.
seen: A signed order shows which partner sent it.
myth: A shared account is enough to prove who acted.
truth: The proof has to point to one identity, such as one person's private key.
src: secplus 1.2

## Privacy | concept | S5.4
is: A person's right to control how information about them is collected and used.
seen: A shopper chooses which personal details a store may keep and what it may use them for.
myth: Privacy and confidentiality are the same thing.
truth: Confidentiality keeps data secret. Privacy is also about whether it should be collected or used at all.
src: secplus 5.4

## Risk | concept | S5.2
is: Exposure to danger, rated by its likelihood and its impact.
seen: A finding moves up the list because attacks on this product have become common.
myth: Likelihood alone decides which risk comes first.
truth: A rare event with a huge impact can outrank a common small one.
src: secplus 5.2

## Vulnerability | concept | S2.3
is: Being open to attack or harm because of a weakness.
seen: A web server still runs a version with a known weakness, although nobody has attacked it yet.
myth: Only software has them.
truth: Hardware, settings, supply chains and people can be weak points as well.
src: secplus 2.3

## Risk mitigation | process | S5.2
is: Addressing a risk by making it less serious.
seen: A company adds a mail filter and daily backups, so an attack would be less likely and would hurt less.
myth: It means the risk is gone.
truth: Some risk always remains, and someone must accept it.
src: secplus 5.2

## Risk transfer | process | S5.2
is: Passing a risk to a third party.
seen: A contract makes a payment provider carry the cost of card fraud.
myth: The organization is no longer accountable.
truth: Money and work can move. Accountability stays.
src: secplus 5.2

## Risk acceptance | process | S5.2
is: Acknowledging a risk and taking no steps to treat it.
seen: Leaders grant an exception and record the reason and date.
myth: Doing nothing about an unknown risk is acceptance.
truth: Acceptance is a recorded choice about a known risk.
src: secplus 5.2

## Risk avoidance | process | S5.2
is: Deciding not to engage in the activity that carries the risk.
seen: A retailer drops a plan to open in a region it cannot protect.
myth: It is always the best strategy.
truth: It also gives up the benefit of the activity.
src: secplus 5.2

## Policy | concept | S5.1
is: A formal statement of the requirements and rules that must be met.
seen: Management signs a short statement: all remote access must be approved. It does not say how to set it up.
myth: It explains each step to take.
truth: Steps belong in procedures. This says what is required.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Standard | concept | S5.1
is: A mandatory rule that makes a policy specific and measurable.
seen: Passwords must have at least 14 characters on every system.
myth: It is optional advice.
truth: Guidelines are optional. This is mandatory.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Procedure | concept | S5.1
is: The detailed, mandatory steps that let a user comply with a policy.
seen: An onboarding checklist tells HR which accounts to request, and in what order.
myth: It sets the company's goals.
truth: Goals come from policy. This shows how to carry it out.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Regulation | concept | S5.4
is: An external rule from an authority that an organization's operations must meet.
seen: A regulator asks a bank for proof of its security controls.
myth: A company may opt out if it has its own policy.
truth: External rules apply whatever the internal policy says.
src: secplus 5.4

## Technical control | control | S1.1
is: Protection carried out by hardware or software.
seen: A review lists encryption, access lists and antivirus in one group, apart from guards and paperwork.
myth: A written password policy is a technical control.
truth: The document is administrative. The system setting that enforces it is technical.
src: secplus 1.1

## Administrative control | control | S1.1
is: A managerial safeguard, such as policy, risk assessment or oversight.
seen: Management requires a signed risk assessment before any project may start.
myth: Managerial and operational controls are the same.
truth: Managerial ones direct and oversee. Operational ones are carried out by people each day.
src: secplus 1.1

## Physical control | control | S1.1 S1.2
is: A tangible safeguard that restricts access to facilities and equipment.
seen: A lighted yard with a guard and fence surrounds the server building.
myth: It matters less in the age of cloud.
truth: Someone who reaches the hardware can bypass many technical safeguards.
src: secplus 1.1

## Preventive control | control | S1.1
is: Stops an unwanted event before it happens.
seen: A door stays locked unless a valid badge is presented.
myth: An alarm is a preventive control because it scares intruders.
truth: An alarm mainly detects. It tells you something is happening rather than blocking it.
src: secplus 1.1

## Detective control | control | S1.1
is: Finds and reports an unwanted event during or after it happens.
seen: A nightly report lists every failed sign-in for someone to check.
myth: Reading logs prevents attacks.
truth: Logs help you notice an attack. Something else has to stop it.
src: secplus 1.1

## Compensating control | control | S1.1
is: An alternative safeguard used when the preferred one is not possible.
seen: A machine that cannot be patched is moved to its own isolated network.
myth: A compensating control means the original requirement can be forgotten.
truth: It stands in for the requirement and must give similar protection, usually with a review date.
src: secplus 4.3

## Due diligence | process | S5.3
is: Investigating a vendor or risk carefully before and during a relationship.
seen: A buyer checks a supplier's finances and breach history.
myth: It is the same as due care.
truth: Diligence is finding out. Care is acting on what you found.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Zero trust | concept | S1.2
is: A strategy that removes implicit trust: never trust, always verify.
seen: An inside user is checked again before reaching a second app.
myth: It is a product you can buy.
truth: It is a strategy made of identity checks, policy decisions and segmentation.
src: secplus 1.2

## Honeypot | tool | S1.2
is: A decoy system built to attract attackers and study them.
seen: A fake server that no employee uses records everyone who connects to it.
myth: A honeypot should hold real data so that it looks convincing.
truth: It should hold only fake data and be isolated, because it is expected to be attacked.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Change management | process | S1.3
is: A review process that keeps changes from introducing new weaknesses.
seen: A team lists affected systems, a test result and a backout plan before it upgrades.
myth: It is only paperwork.
truth: It catches conflicts and gives a way back when a change fails.
up: NIST CSF 2.0: Protect
src: secplus 1.3

## Impact analysis | process | S1.3
is: Working out what a proposed change could affect before making it.
seen: Before an upgrade, a team lists every service that depends on the database.
myth: Impact analysis is done after a change to see what broke.
truth: It happens before approval, so the decision is made with the consequences in view.
src: secplus 1.3

## Backout plan | process | S1.3
is: Prepared steps for returning to the previous state if a change fails.
seen: An update breaks printing, and the team restores the old version in ten minutes.
myth: A tested change does not need a way back.
truth: Tests miss things. A way back limits the damage when they do.
src: secplus 1.3

## Version control | tool | S1.3
is: Keeping a history of changes so any earlier state can be seen or restored.
seen: An engineer compares today's configuration with last month's to find what changed.
myth: Version control is only for program code.
truth: It also suits configurations, documents and diagrams.
src: secplus 1.3

## Maintenance window | process | S1.3
is: An agreed time for changes, when disruption does the least harm.
seen: The router upgrade is booked for 2 a.m. on Sunday.
myth: Changes made in a maintenance window do not need approval.
truth: The window sets when a change happens. Approval decides whether it happens.
src: secplus 1.3

## Security governance | concept | S5.1
is: The policies, roles and oversight structures that steer a security program.
seen: A committee sets the rules, and a central team checks each branch.
myth: It is the daily work of the security team.
truth: It sets the direction. Operations carry it out.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Compliance | concept | S5.4
is: Meeting the laws, contracts and standards that apply to you.
seen: A shop shows an outside body that it meets every rule it agreed to when it began to take card payments.
myth: A compliant organization is a secure one.
truth: Compliance shows that set requirements were met. Attackers are not limited to that list.
up: NIST CSF 2.0: Govern
src: secplus 5.4

## Business continuity plan | process | S3.4 S5.1
is: A policy-backed plan for keeping operations and services running in a disruption.
seen: A call center moves to home working within an hour of a power cut.
near: Disaster recovery plan
myth: It is the same as a disaster recovery plan.
truth: Recovery restores IT. Continuity keeps the business going meanwhile.
up: NIST CSF 2.0: Recover
src: secplus 5.1

## Disaster recovery plan | process | S3.4 S5.1
is: The documented process for restoring IT resources after a significant disruption.
seen: After the data center is lost, engineers follow a document that says which servers to rebuild first and from which copies.
near: Business continuity plan
myth: Backups are a plan.
truth: Backups are one ingredient. The plan says who restores what, and in what order.
up: NIST CSF 2.0: Recover
src: secplus 5.1

## Business impact analysis | process | S5.2
is: Identifies business functions and quantifies the effect of losing each one.
seen: A study shows that losing payroll for two days costs more than losing email.
myth: It lists threats and attackers.
truth: That is risk assessment. This measures the effect of losing a function.
up: NIST CSF 2.0: Identify
src: secplus 5.2

## RTO | concept | S5.2 S3.4
is: Recovery time objective: how quickly a system must be working again.
seen: The booking system must be back within four hours of failing.
near: RPO
myth: RTO says how much data you can afford to lose.
truth: That is RPO. RTO is about time until the service is back.
up: NIST CSF 2.0: Recover
src: secplus 3.4

## RPO | concept | S5.2 S3.4
is: Recovery point objective: the longest gap between copies that a business can tolerate.
seen: A shop that can lose 15 minutes of sales needs copies at least that often.
near: RTO
myth: It says how fast systems must return.
truth: That is RTO. This one is about lost data.
up: NIST CSF 2.0: Recover
src: secplus 3.4

## Security awareness training | control | S5.6
is: Teaching people to notice and report threats in their daily work.
seen: Staff take short lessons on spotting fake invoices and how to report them.
myth: One course at hiring is enough.
truth: Threats and habits change, so training is repeated and matched to each role.
up: NIST CSF 2.0: Protect
src: secplus 5.6

## Phishing simulation | control | S5.6
is: A campaign of practice messages that trains users and measures results.
seen: A second campaign shows that twice as many people reported the message.
myth: A low click rate is the only goal.
truth: Reports matter too, because they warn the team early.
up: NIST CSF 2.0: Protect
src: secplus 5.6

## Key risk indicator | concept | S5.2
is: A measure tied to a primary risk factor in the risk register.
seen: A dashboard turns amber when failed backups pass a set limit.
myth: It shows how well a goal was met.
truth: That is a performance measure. This one signals rising exposure.
up: NIST CSF 2.0: Govern
src: secplus 5.2

## Risk register | tool | S5.2
is: A list of potential threats with their risks, owners and thresholds.
seen: A project adds a new entry when it starts using a new supplier.
myth: It belongs to the IT team alone.
truth: Owners come from across the business.
up: NIST CSF 2.0: Identify
src: secplus 5.2

## Annualized loss expectancy | concept | S5.2
is: Expected yearly cost of a risk: the loss from one event times how often it happens a year.
seen: A $10,000 outage expected twice a year is budgeted at $20,000.
myth: ALE is the cost of a single incident.
truth: That is single loss expectancy, SLE. ALE multiplies it by the yearly rate, ARO.
src: secplus 5.2

## Risk appetite | concept | S5.2
is: How much risk an organization is willing to take to reach its goals.
seen: A startup's leaders agree to move fast and accept some outages.
myth: Every organization should aim for zero risk.
truth: Zero risk is not achievable. Leaders choose a level that suits their goals.
up: NIST CSF 2.0: Govern
src: secplus 5.2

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
src: secplus 5.1

## Vendor assessment | process | S5.3
is: Checking a supplier's security before and during a contract.
seen: A supplier completes a questionnaire and shares proof of its last test.
near: Due diligence
myth: A big supplier does not need checking.
truth: Size is no proof. Large suppliers are attractive targets and get breached too.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Service level agreement | concept | S5.3
is: A contract that sets measurable service targets, such as uptime.
seen: A host promises 99.9% uptime and refunds customers when it misses.
myth: An SLA stops outages.
truth: It defines the target and the remedy. It does not prevent failure.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Non-disclosure agreement | concept | S5.3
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

## Penetration testing | process | S5.5
is: An assessment that tries to uncover weaknesses and then exploit them.
seen: Testers chain a weak password and an open share to reach payroll.
myth: It is the same as a scan.
truth: A scan lists weaknesses. This one proves what they lead to.
up: NIST CSF 2.0: Identify
src: secplus 5.5

## Insider threat | attack | S2.1 S5.6
is: Harm caused by someone with legitimate access, on purpose or by accident.
seen: An employee who has resigned downloads the client list at midnight.
myth: Insider threats are always malicious.
truth: Many are careless mistakes, such as sending a file to the wrong person.
src: secplus 2.1

## Provisioning | process | S4.6
is: Setting up user accounts, with de-provisioning when they are no longer needed.
seen: A contractor's account is created with an end date.
myth: The job is done once the account works.
truth: Access must also change and end, or unused accounts pile up.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Access review | process | S5.5
is: Checking that the rights people were assigned still match their duties.
seen: Each quarter, managers compare everyone's rights with their duties and remove those of a former intern.
myth: It is only needed when someone leaves.
truth: Rights also pile up when people change roles.
up: NIST CSF 2.0: Protect
src: secplus 5.5

## Role-based access control | control | S4.6
is: Assigns permissions to roles and then users to those roles.
seen: A new editor receives the same rights as every other editor.
near: Attribute-based access control
myth: It reacts to time and location.
truth: Attribute-based rules do that. This follows the role.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Least privilege | concept | S2.5
is: Limiting access to only what a user or device needs to do its work.
seen: A backup account can read files but cannot delete them.
myth: It applies only to people.
truth: Devices, services and programs need limits too.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Attribute-based access control | control | S4.6
is: Flexible policies that combine details of the subject, object and situation.
seen: A doctor can open a chart only on shift and inside the hospital.
near: Role-based access control
myth: It is simpler to set up than roles.
truth: It is more flexible, but the policies take more work.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Multifactor authentication | control | S4.6 S2.5
is: Using more than one type of credential to sign in.
seen: A stolen password is not enough, because the bank also asks for a fingerprint.
myth: Two passwords count.
truth: They are the same type. The factors must differ.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Single sign-on | control | S4.6
is: One sign-in that opens several applications.
seen: After signing in once in the morning, a user opens mail, chat and payroll.
near: Federation
myth: Single sign-on means using the same password on every site.
truth: That is password reuse. With SSO, one trusted service signs you in to the others.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Federation | concept | S4.6
is: A single sign-in shared by networks that belong to different organizations.
seen: A supplier's staff use their own company login on your ordering site.
near: Single sign-on
myth: It copies passwords between companies.
truth: The home organization checks the user and sends a statement. No password is shared.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Privileged access management | control | S4.6
is: Tight control over powerful accounts, such as vaulting and time limits.
seen: An engineer checks out an admin password for 30 minutes while the session is recorded.
myth: Administrators should use their admin account for email too.
truth: Everyday work belongs in a normal account, so one bad link does not expose admin rights.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## VPN | control | S3.2
is: A technology that lets authorized users reach a private network over an untrusted one.
seen: A salesperson opens the internal price list from a hotel through an encrypted tunnel.
myth: Full and split tunnels work the same way.
truth: A full tunnel sends all traffic through. A split tunnel sends only company traffic.
src: secplus 3.2

## Firewall | control | S3.2 S4.5
is: A device or program that allows or blocks traffic by rule.
seen: Web traffic gets through to a server, and everything else is dropped at the edge.
near: Intrusion prevention system; Web application firewall
myth: Firewall rules can be in any order.
truth: Most firewalls use the first rule that matches, so order changes the result.
up: NIST CSF 2.0: Protect
src: secplus 3.2

## WPA3 | protocol | S4.1
is: Wi-Fi protection that uses SAE during the handshake and encrypts each user's data separately.
seen: Two guests share one café network, yet neither can read the other's wireless traffic.
myth: It makes a weak password safe.
truth: It resists offline guessing, but a strong password still matters.
src: secplus 4.1

## Industrial control system | concept | S3.1
is: Computers that run physical processes, such as power, water or factories.
seen: A scan that would be harmless in an office could stop a water pump.
myth: Industrial systems should be patched the day a fix comes out.
truth: Safety and uptime come first. Changes are tested and scheduled, and isolation covers the gap.
src: secplus 3.1

## Network segmentation | control | S2.5 S3.2
is: Dividing a network so trouble in one part cannot easily spread.
seen: Card terminals sit on their own network, away from guest Wi-Fi.
myth: Segmentation is only for performance.
truth: It also limits how far an intruder can move.
up: NIST CSF 2.0: Protect
src: secplus 4.3

## DMZ | control | S3.2
is: A separate zone that sits between an untrusted network and the secure one.
seen: A mail gateway in its own zone receives messages before they go inside.
myth: It is the safest place for a database.
truth: It holds what the public must reach. Databases belong further in.
src: secplus 3.2

## Shared responsibility model | concept | S3.1
is: A responsibility matrix of what the cloud provider secures and what the customer does.
seen: With rented servers the customer patches the system, and with rented software the provider does.
myth: The split is the same for every cloud service.
truth: It shifts. The customer manages more with infrastructure and less with software.
src: secplus 3.1

## Hybrid cloud | concept | S3.1
is: An environment that spans both private and public cloud space.
seen: One policy tool covers the company's own servers and its rented ones.
myth: It is safer because part of it is private.
truth: The connection between the two needs consistent rules, or gaps appear.
src: secplus 3.1

## Container | tool | S3.1
is: A packaged application that shares the host's operating system kernel.
seen: A developer ships an app with its libraries, and it starts in a second on any host.
myth: A container isolates as strongly as a virtual machine.
truth: Containers share the host's kernel, so a kernel flaw can affect them all.
src: secplus 3.1

## Internet of Things | concept | S3.1
is: Everyday devices with network connections, often with weak or fixed settings.
seen: A smart TV, a thermostat and a door lock join the office Wi-Fi, each with settings that cannot be changed.
near: Industrial control system
myth: Small smart devices are not worth attacking.
truth: They can be a foothold into the network or part of a botnet.
src: secplus 3.1

## SASE | concept | S3.2
is: Networking and security delivered together from the cloud, close to each user.
seen: Remote staff connect to a nearby cloud service that filters and routes all their traffic.
near: VPN
myth: SASE is a stronger kind of office firewall box.
truth: It is a cloud-delivered service that combines wide-area networking with security checks.
src: secplus 3.2

## Jump server | control | S3.2 S4.6
is: A hardened host that administrators must pass through to reach sensitive systems.
seen: Nobody can reach the database servers without first signing in to one watched machine.
myth: A jump server is a spare used when the main one fails.
truth: That is a standby. A jump server is a controlled gateway for administration.
src: secplus 3.2

## Web application firewall | control | S3.2 S4.5
is: A filter for web requests that blocks attacks such as SQL injection.
seen: A form entry containing database commands is stopped before the site sees it.
near: Firewall; Intrusion prevention system
myth: With a WAF in place, developers need not fix injection flaws.
truth: It is an extra layer that can be bypassed. The code still needs the fix.
up: NIST CSF 2.0: Protect
src: secplus 3.2

## Data classification | process | S3.3
is: Grouping data by how much harm its disclosure would cause.
seen: A merger plan is labeled Critical, and a press release is labeled Public.
myth: Every file needs the highest label.
truth: Labels that fit keep protection where the harm would be greatest.
up: NIST CSF 2.0: Protect
src: secplus 3.3

## Data masking | control | S3.3
is: Replacing characters or fields so sensitive data is hidden from view.
seen: Testers get customer records in which the names are scrambled.
near: Tokenization
myth: It is the same as encryption.
truth: Encryption is reversed with a key. Masked values may have no way back.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Tokenization | control | S3.3
is: Swapping a sensitive value for a stand-in, with the real one kept in a secure vault.
seen: A shop stores a random reference while the payment provider keeps the card number.
near: Data masking
myth: A token can be turned back into the original with the right math.
truth: There is no formula. Only the vault links the token to the real value.
up: NIST CSF 2.0: Protect
src: secplus 3.3

## Data sanitization | process | S4.2
is: Removing data so that it cannot be recovered.
seen: Old drives are overwritten or destroyed, and a certificate is filed.
myth: Deleting files and emptying the bin makes a drive safe to sell.
truth: That often leaves the data recoverable. Overwriting, crypto-erase or destruction is needed.
up: NIST CSF 2.0: Protect
src: secplus 4.2

## Data retention | process | S4.2 S3.3
is: Rules for how long data is kept and when it must be destroyed.
seen: Seven-year-old invoices are destroyed on schedule, while newer ones stay.
myth: Keeping all data forever is the safest choice.
truth: Old data adds cost, legal exposure and more to lose in a breach.
src: secplus 4.2

## Data at rest | concept | S3.3
is: Data sitting in storage, such as on a disk or in a database.
seen: A customer table sits in a database overnight, waiting to be used.
near: Data in transit
myth: TLS protects data stored on a server's disk.
truth: TLS protects data while it moves. Storage needs its own encryption.
src: secplus 3.3

## Data in transit | concept | S3.3
is: Data moving across a network.
seen: Someone capturing cafe Wi-Fi sees only scrambled web traffic.
near: Data at rest
myth: Traffic inside the office does not need encryption.
truth: An intruder or insider can capture internal traffic too.
src: secplus 3.3

## Symmetric encryption | concept | S1.4
is: Encryption and decryption with one identical key.
seen: Two offices use one key to protect the link between them.
near: Asymmetric encryption
myth: It solves the problem of sharing keys.
truth: Sharing the key safely is its weak point. Asymmetric encryption helps with that.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Asymmetric encryption | concept | S1.4
is: A key pair, where what the public key locks only the private key can open.
seen: Anyone can send you a sealed message using a key you publish on your website.
near: Symmetric encryption
myth: To send someone a secret, encrypt it with your own private key.
truth: Use the recipient's public key. Your private key is for signing.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Hashing | concept | S1.4
is: Turning data into a fixed-length fingerprint that cannot be reversed.
seen: A downloaded file's SHA-256 value is compared with the one on the publisher's page.
myth: Hashing is a kind of encryption you can decrypt with a key.
truth: There is no key and no way back. You can only hash again and compare.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Salting | control | S1.4
is: Adding a unique random value to each password before hashing it.
seen: Two users chose the same password, yet their stored values are different.
myth: A salt has to be kept secret to work.
truth: It is stored beside the hash. It works by being unique, which defeats precomputed tables.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Digital signature | control | S1.4
is: A mechanism made with a sender's private key that proves origin and integrity.
seen: A contract opens with a note that its signer is verified.
near: Non-repudiation
myth: It hides the message from others.
truth: It proves who sent it. Hiding it takes encryption.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Certificate authority | concept | S1.4
is: A trusted party that issues certificates linking a public key to an identity.
seen: A company proves that it owns its domain, and a trusted outside party then vouches for its public key.
myth: A padlock in the browser means the site is honest.
truth: It means the connection is encrypted to that domain. A scam site can have one too.
src: secplus 1.4

## High availability | concept | S3.4
is: Design that keeps a service running when a part fails.
seen: When one of two servers dies, the other takes over within seconds and the service stays up.
near: RTO
myth: High availability replaces backups.
truth: Copies kept in step also copy mistakes and ransomware. You still need backups.
src: secplus 3.4

## Hot site | concept | S3.4
is: A running standby location, often a commercial service, that lets work continue.
seen: Staff walk into a second office and sign in as usual.
myth: Every business needs one.
truth: It costs the most. The cost of downtime decides whether it is worth it.
up: NIST CSF 2.0: Recover
src: secplus 3.4

## Offline backup | control | S3.4 S2.5
is: A copy kept disconnected, so malware on the network cannot reach it.
seen: Ransomware encrypts the servers and the network copies, but not the drive in the safe.
myth: A backup counts as working once the job says it completed.
truth: Only a test restore proves that it can be used.
up: NIST CSF 2.0: Protect
src: secplus 3.4

## Asset inventory | process | S4.2
is: A record of the hardware, software and data an organization holds.
seen: A scan finds four laptops that no list mentions.
myth: It only counts hardware.
truth: Software and data must be tracked too, or their risks stay hidden.
up: NIST CSF 2.0: Identify
src: secplus 4.2

## End of life | concept | S4.2 S2.3
is: The stage when a maker no longer sells or supports a product.
seen: A camera's maker stops releasing security fixes in June.
myth: The product is safe while it still works.
truth: It works, but new flaws stay open. Replace it or isolate it.
src: secplus 2.3

## Configuration baseline | control | S4.1
is: An approved, documented secure setup that systems are compared against.
seen: A weekly check flags a server whose settings differ from the approved ones.
myth: Once set, a baseline never changes.
truth: It is updated through change management as threats and software change.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Nation-state actor | concept | S2.1
is: A state-sponsored attacker with large resources and high skill.
seen: A government-backed group targets a rival country's power grid.
myth: They attack only governments.
truth: Suppliers, energy firms and research labs are targets as well.
src: secplus 2.1

## Organized crime | concept | S2.1
is: A close-knit group of attackers set up to make money.
seen: A group rents out malware and takes a share of each payment.
myth: Its members work alone.
truth: They are organized, with roles, suppliers and customers.
src: secplus 2.1

## Hacktivist | concept | S2.1
is: An attacker whose goal is disruption for a cause.
seen: A group floods a ministry's site on the day of a vote.
myth: Their aim is money.
truth: They want attention or change. Criminals want money.
src: secplus 2.1

## Shadow IT | concept | S2.1 S4.2
is: Technology that staff use without the organization's approval.
seen: A team keeps client files in a personal cloud account because it is easier.
myth: Shadow IT is always malicious.
truth: It usually comes from people trying to get work done. It is still a blind spot.
src: secplus 2.1

## Phishing | attack | S2.2 S5.6
is: Fraudulent messages that trick people into giving information or running something.
seen: An email about a missed delivery links to a fake sign-in page.
near: Spear phishing; Vishing; Smishing; Business email compromise
myth: Phishing emails can be spotted by their bad spelling.
truth: Many are now well written. Check the sender, the link and the request itself.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Spear phishing | attack | S2.2
is: A deceptive message researched and written for one person or group.
seen: An email names your project and your manager, and asks you to open a report.
near: Phishing; Business email compromise; Vishing
myth: Spear phishing is sent to millions of people.
truth: It is the opposite. It is aimed at a few chosen targets.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Vishing | attack | S2.2
is: A form of phishing that uses voice calls.
seen: A caller posing as the help desk asks a clerk to read out a login code.
near: Phishing; Spear phishing; Smishing
myth: Caller ID proves who is calling.
truth: Numbers can be faked. Hang up and call a known number.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Smishing | attack | S2.2
is: A form of phishing that uses text messages.
seen: A text on your phone says that your bank account is locked and gives a link.
near: Phishing; Vishing
myth: Text messages are safer than email.
truth: They have fewer filters, and short links hide where they lead.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Business email compromise | attack | S2.2
is: Using a real or look-alike business mailbox to redirect money or data.
seen: A supplier's genuine mailbox sends new bank details for the next invoice.
near: Phishing; Spear phishing
myth: Mail filters will stop business email compromise.
truth: These messages often hold no link or malware. Confirming by phone is what stops them.
src: secplus 2.2

## Watering hole attack | attack | S2.2
is: Infecting a website that the chosen victims already visit.
seen: Engineers at one firm are all infected by the same trade news site.
myth: You are safe if you only visit well-known sites.
truth: Known sites can be compromised, and that trust is what the attacker uses.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Supply chain attack | attack | S2.2 S5.3
is: Reaching a target through a supplier, a component or an update it trusts.
seen: A signed update from a trusted vendor carries malicious code to its customers.
myth: Software from a trusted vendor needs no checking.
truth: The vendor itself can be compromised, so updates and components still need monitoring.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Zero-day | concept | S2.3
is: A flaw exploited before the vendor has a fix.
seen: Attacks begin on Monday and the vendor's patch arrives on Friday.
myth: Fast patching protects you from zero-days.
truth: There is no patch yet. Segmentation, monitoring and least privilege limit the damage.
src: secplus 2.3

## SQL injection | attack | S2.3 S2.4
is: Introducing database commands into an application through its input.
seen: A search box returns every customer after someone adds a quotation mark and a condition.
near: Cross-site scripting
myth: A firewall is the real fix.
truth: Input validation and prepared statements in the code are the fix.
up: OWASP Top 10: Injection
src: secplus 2.4

## Cross-site scripting | attack | S2.3
is: Planting script in a page so it runs in other visitors' browsers.
seen: A comment on a forum sends every reader's session cookie to a stranger.
near: SQL injection
myth: Cross-site scripting attacks the web server's database.
truth: It runs in the victim's browser. Encoding output is the main defense.
up: OWASP Top 10: Injection
src: secplus 2.3

## Buffer overflow | attack | S2.3
is: Writing more data than memory was set aside for, so it spills into other memory.
seen: A very long file name crashes a program and then runs the attacker's code.
myth: Buffer overflows can happen equally in every programming language.
truth: Languages that check memory bounds prevent most of them. C and C++ leave it to the programmer.
src: secplus 2.3

## Race condition | concept | S2.3
is: A flaw where the result depends on which of two actions finishes first.
seen: Two withdrawals sent at the same instant both pass the balance check.
myth: A check just before use is always enough.
truth: The value can change between the check and the use, known as TOCTOU.
src: secplus 2.3

## Ransomware | attack | S2.4
is: Malware that locks or steals data and demands payment.
seen: Every file gets a new extension and a note asks for cryptocurrency.
myth: Paying the ransom guarantees the files come back.
truth: There is no guarantee, and stolen data can still be leaked. Tested offline copies are safer.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## Rootkit | attack | S2.4
is: Malware that hides itself deep in a system and keeps privileged access.
seen: The process list looks clean, yet a check from a separate boot disk finds malware.
myth: Antivirus running on the infected system will reliably find a rootkit.
truth: The rootkit can lie to that system. Checking from outside or rebuilding is safer.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.4

## Password spraying | attack | S2.4
is: Trying one common password against many accounts, to avoid lockouts.
seen: Two hundred accounts each show a single failed sign-in within ten minutes.
near: Brute force
myth: Account lockout stops password spraying.
truth: Each account sees only a try or two, so the lockout never triggers.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4

## Brute force | attack | S2.4
is: Trying many passwords against an account until one works.
seen: One account has 900 failed sign-ins from the same address in five minutes.
near: Password spraying
myth: Changing passwords every month is the best defense against brute force.
truth: Length, lockouts or delays, and a second factor help far more.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4

## Denial of service | attack | S2.4
is: Overwhelming a service so real users cannot use it.
seen: A ticket site slows to a stop under traffic from thousands of devices.
near: Ransomware
myth: A denial-of-service attack means data was stolen.
truth: It attacks availability. It can hide other activity, so check, but it is not theft by itself.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## On-path attack | attack | S2.4
is: Secretly sitting between two parties to read or change their traffic.
seen: On hotel Wi-Fi, a laptop pretends to be the gateway and relays every message.
near: Evil twin
myth: An on-path attacker can read properly validated TLS traffic.
truth: They can carry it, but not read it, unless the user accepts a bad certificate.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4

## Patch management | process | S2.5 S4.3
is: Applying updates in an organized way to close known weaknesses.
seen: A tool shows which servers missed this month's updates.
myth: Install every update the moment it appears.
truth: Test first and set priorities, or an update may cause its own outage.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Application allow list | control | S2.5 S4.1
is: Only approved programs can run, and everything else is blocked.
seen: A downloaded game refuses to start on a till because nobody approved it.
myth: Blocking known bad programs gives the same protection.
truth: A block list misses anything new. An allow list stops the unknown by default.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Hardening | process | S2.5 S4.1
is: Reducing what can be attacked by removing or locking down what is not needed.
seen: On a new server, unused services are switched off and default passwords replaced.
near: Configuration baseline
myth: Default settings are chosen for the best security.
truth: Defaults are often chosen for easy setup.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## SIEM | tool | S4.4
is: A product that brings security events together with real-time monitoring and management.
seen: One system collects events from firewalls, servers and sensors, links them and raises an alert in real time.
near: EDR; SOAR
myth: It works well right out of the box.
truth: Its rules need tuning, or real alerts are lost in noise.
up: NIST CSF 2.0: Detect
src: secplus 4.4

## Log aggregation | process | S4.4 S4.9
is: Bringing logs from many systems into one place.
seen: An attacker wipes a server's records, but copies already sit elsewhere.
near: SIEM
myth: Logs are safest on the machine that made them.
truth: Whoever controls that machine can erase them. Send a copy away.
up: NIST CSF 2.0: Detect
src: secplus 4.4

## Alert tuning | process | S4.4
is: Adjusting detection rules to cut false alarms without missing real ones.
seen: A backup job that raised 300 alarms a night is excluded by name and time.
myth: Turning off a noisy rule is tuning.
truth: That creates a blind spot. Narrow the rule instead.
up: NIST CSF 2.0: Detect
src: secplus 4.4

## Data loss prevention | control | S4.4 S4.5
is: Tools that spot and stop sensitive data leaving.
seen: An email with 500 card numbers is held before it goes out.
myth: Data loss prevention is a kind of backup.
truth: It stops leaks. It does not restore lost files.
up: NIST CSF 2.0: Protect
src: secplus 4.4

## NetFlow | tool | S4.4 S4.9
is: A protocol that samples sessions and collects data about IP traffic.
seen: A graph shows a printer talking to an unknown country.
near: Packet capture
myth: It records the content of messages.
truth: It records who, when and how much. A packet capture holds the content.
up: NIST CSF 2.0: Detect
src: secplus 4.4

## Packet capture | tool | S4.9
is: A recording of actual network traffic, including its content.
seen: An analyst rebuilds the file that was downloaded from recorded traffic.
near: NetFlow
myth: A packet capture lets you read all traffic, even encrypted.
truth: Encrypted content stays unreadable without the keys. You still see addresses and timing.
up: NIST CSF 2.0: Detect
src: secplus 4.9

## Endpoint log | concept | S4.9
is: Records from a computer itself, such as processes, sign-ins and file changes.
seen: The laptop's own records show Word starting PowerShell at 9:14.
near: Log aggregation
myth: Firewall logs show which program on a laptop made a connection.
truth: They usually show addresses and ports. The device's own records name the program.
src: secplus 4.9

## Metadata | concept | S4.9
is: Data about data, such as author, time, place or device.
seen: A leaked photo reveals where and when it was taken.
myth: Removing the visible text from a file removes all sensitive information.
truth: Hidden properties can still show the author, location or edit history.
src: secplus 4.9

## Intrusion prevention system | control | S4.5
is: A tool placed in the traffic path that blocks attacks it recognizes.
seen: A known exploit is dropped in transit before it reaches the server.
near: Firewall; Web application firewall; Intrusion detection system
myth: An IDS blocks attacks just like an IPS.
truth: An IDS only alerts. An IPS is in the path and can block.
up: NIST CSF 2.0: Protect
src: secplus 3.2

## Intrusion detection system | control | S4.5
is: A tool that watches traffic or hosts and raises an alert, without blocking.
seen: A copy of the traffic is examined, and staff are told about a suspicious scan.
near: Intrusion prevention system; SIEM; EDR
myth: An IDS slows traffic because everything passes through it.
truth: It usually watches a copy of the traffic, so it is not in the path.
up: NIST CSF 2.0: Detect
src: secplus 4.5

## EDR | tool | S4.5
is: Software on each device that records behavior, detects threats and can respond.
seen: A laptop is cut off from the network from a console seconds after odd behavior.
near: SIEM; Intrusion detection system
myth: EDR is just another name for signature antivirus.
truth: It watches behavior over time and lets a team investigate and respond.
up: NIST CSF 2.0: Detect
src: secplus 4.5

## DMARC | protocol | S4.5
is: An email rule telling receivers what to do when SPF and DKIM checks fail.
seen: Fake mail using your company's domain is rejected by other providers.
myth: DMARC stops every phishing email.
truth: It protects against forged use of your exact domain, not look-alike domains.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Mobile device management | control | S4.1
is: Central control over phones and tablets, including settings and remote wipe.
seen: A lost phone is erased from the office within minutes.
myth: MDM is only useful when the company owns the phone.
truth: With personal phones, it can manage just a work area and wipe only that.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Vulnerability scan | process | S4.3
is: An ongoing automated process that identifies weaknesses.
seen: A weekly job reports new missing updates on the web servers.
near: Penetration testing
myth: One scan a year is enough.
truth: New flaws appear all the time, so scanning is continuous.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## CVSS | framework | S4.3
is: A 0 to 10 score for how severe a vulnerability is.
seen: A flaw rated 9.8 can be used remotely with no sign-in.
near: CVE
myth: Always fix the highest CVSS score first.
truth: Severity is not risk. Exposure, active use and the value of the system matter too.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## CVE | framework | S4.3
is: A public identifier for one specific known vulnerability.
seen: Two different tools report the same flaw under the same number.
near: CVSS
myth: Every weakness in your systems has a CVE number.
truth: Misconfigurations and flaws in your own software usually do not.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## False positive | concept | S4.3
is: An alarm raised when there is no problem.
seen: An antivirus tool blocks a harmless in-house program.
myth: It is worse than a false negative.
truth: A missed real problem usually does more harm. Too many false alarms still wear people out.
src: secplus 4.3

## Remediation validation | process | S4.3
is: Confirming that a problem is resolved after acting on it.
seen: A rescan and an audit both show the hole is closed.
myth: A closed ticket means the fix worked.
truth: Only a rescan, audit or check proves it.
src: secplus 4.4

## Exception | process | S4.3
is: Documented approval to leave a finding unfixed for a set time.
seen: A medical device cannot be updated until March, so the owner signs off with an end date.
near: Risk acceptance; Compensating control
myth: An approved exception is permanent.
truth: It should have an owner, an end date and a safeguard meanwhile.
src: secplus 4.3

## Orchestration | process | S4.7
is: Combining separate automated tasks and tools into one process.
seen: A new hire's request creates accounts, a laptop order and training in one run.
near: Automation; SOAR
myth: It is another word for automation.
truth: Automation does one task. This joins many of them.
src: secplus 4.7

## Automation | process | S4.7
is: Letting a script or tool carry out routine tasks at a steady standard.
seen: A script applies the same secure settings to 200 servers.
near: Orchestration; SOAR
myth: It removes the need for people.
truth: It frees people for harder work. They still review and maintain it.
src: secplus 4.7

## SOAR | tool | S4.7
is: One platform that joins security operations, threat intelligence and response.
seen: A platform gathers details about an address and closes a routine case by itself.
near: Orchestration; SIEM; Automation
myth: It is the same as a SIEM.
truth: A SIEM collects and alerts. This one acts on the alert.
up: NIST CSF 2.0: Respond
src: secplus 4.7

## Guard rails | control | S4.7
is: Limits that keep an automated system from doing harm.
seen: A script may block addresses, but never those on a protected list.
near: Automation
myth: Guard rails defeat the purpose of automation.
truth: They let you trust it with more, because a mistake stays small.
src: secplus 4.7

## Impossible travel | concept | S2.4
is: Account use that geography rules out, such as two far cities in one hour.
seen: Email is read in New York minutes before a download in Los Angeles.
myth: It always proves an account was stolen.
truth: A VPN can cause it too, so check before you act.
src: secplus 2.4

## Time synchronization | control | S4.9 S4.4
is: Matching clocks across systems so that a SIEM can line up events.
seen: A collector shows a login after the logout because one clock runs ahead.
myth: A few minutes of difference do not matter.
truth: They can put the steps of an attack in the wrong order.
src: secplus 4.4

## Incident response plan | process | S4.8
is: Written instructions for reacting to a security incident, with roles and definitions.
seen: A page defines what counts as an incident and who must be told.
myth: Only technical staff need it.
truth: Legal, communications and leadership have roles too.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Tabletop exercise | process | S4.8
is: A discussion that walks a team through an incident scenario.
seen: Managers talk through an attack around a table, and the facilitator adds a surprise: the backup is damaged too.
myth: It tests whether systems really fail over.
truth: It tests the plan and the people. A failover test checks systems.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Containment | process | S4.8
is: Limiting the spread of damage, for example with a quarantine.
seen: A switch port is shut while the team studies one server.
near: Eradication; Recovery
myth: It removes the attacker.
truth: It holds the damage still. Removal comes next.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Eradication | process | S4.8
is: Removing the cause of an incident.
seen: After the damage is contained, the team deletes every account and file that the intruder left behind.
near: Containment; Recovery
myth: Rebooting clears an infection.
truth: Many threats survive a reboot. Remove the cause and check.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Recovery | process | S4.8
is: Restoring systems and data to normal operation.
seen: After the malware is gone, the order system is rebuilt from a clean copy and tested before it reopens.
near: Containment; Eradication; Disaster recovery plan
myth: It starts as soon as the attack is noticed.
truth: Contain and remove first, or the attacker comes back with the system.
up: NIST CSF 2.0: Recover
src: secplus 4.8

## Lessons learned | process | S4.8
is: Reviewing an incident afterward to improve the plan and defenses.
seen: A review adds a missing phone number to the response plan.
near: Root cause analysis
myth: It is only for large incidents.
truth: Small ones and near misses also show what to fix.
up: NIST CSF 2.0: Identify
src: secplus 4.8

## Root cause analysis | process | S4.8
is: Discovering the origin of a security event.
seen: A trail leads from a leaked file back to an unreviewed permission.
near: Lessons learned
myth: The first symptom is the cause.
truth: A symptom shows where to begin. The cause is further back.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Chain of custody | process | S4.8
is: Documentation that evidence was under strict control at every moment.
seen: A sealed bag carries a form with each handler's name and time.
near: Order of volatility
myth: Matters only in criminal cases.
truth: Any dispute can turn on whether evidence was altered.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Order of volatility | concept | S4.8
is: The rule to acquire the most short-lived evidence first.
seen: A responder saves running processes before copying a disk.
near: Chain of custody
myth: The hard disk always comes first.
truth: Memory vanishes with power, so it comes before disk.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Legal hold | process | S4.8
is: An order to preserve information that may be needed in a legal case.
seen: Automatic deletion of a team's mail is switched off after a lawsuit is filed.
near: Data retention
myth: The normal deletion schedule continues during a lawsuit.
truth: A hold overrides the schedule until it is lifted.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Red team | concept | S5.5
is: The offensive side of a security exercise.
seen: One team attacks while another defends, and both compare notes afterward.
near: Penetration testing
myth: Its goal is to embarrass the defenders.
truth: Its goal is to improve detection and response.
src: secplus 5.5

## Software composition analysis | process | S2.3
is: Watching an application's packages for known weaknesses.
seen: A tool warns that a library three levels deep has a new flaw.
myth: It tests the code your team wrote.
truth: It looks at the packages your code relies on.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Default credentials | attack | S2.2
is: Factory usernames and passwords that were never changed.
seen: A printer's admin page opens with the login from its manual.
near: Brute force
myth: Default passwords only matter on devices facing the internet.
truth: Inside a network they are an easy way to move from one device to the next.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Privilege escalation | attack | S2.4
is: Gaining higher rights than you were given.
seen: A web server account abuses a sudo rule and becomes root.
myth: Privilege escalation always means becoming an administrator.
truth: Reaching another user's data at the same level is horizontal escalation.
up: MITRE ATT&CK: Privilege Escalation
src: secplus 2.4

## Evil twin | attack | S4.1
is: A fake access point that copies a real network's name.
seen: Two networks named "Airport_Free" appear, and one belongs to a laptop.
near: On-path attack
myth: A network with the right name is the right network.
truth: Anyone can use any name. Certificates or a trusted tunnel give real assurance.
src: secplus 2.2

## Pretexting | attack | S2.2
is: Inventing a believable story to get information or access.
seen: A caller says they are the new auditor and need the server room layout.
near: Vishing; Phishing
myth: Pretexting only works on careless people.
truth: A researched story fools careful people too. Verification steps are what help.
src: secplus 2.2

## Authentication factor | concept | S4.6
is: One kind of proof of identity: something you know, have or are.
seen: A PIN is something you know, and a fingerprint is something you are.
near: Multifactor authentication
myth: A password plus a PIN is two of them.
truth: Both are things you know, so they count once.
src: secplus 4.6

## Threat | concept | S5.2
is: A possible danger that could compromise an asset.
seen: A former employee who left in anger still knows the alarm code.
near: Vulnerability; Risk
myth: It is the same as a vulnerability.
truth: A threat takes advantage of a vulnerability. One is the danger, the other the weak spot.
src: secplus 5.2

## Exploit | concept | S2.3
is: A way to use a flaw to attack a program or system.
seen: A short program uses a known flaw in a mail server to open a command line on it.
near: Vulnerability
myth: A flaw is harmless until its exploit is published.
truth: Attackers may already have a private one.
src: secplus 2.3

## Risk tolerance | concept | S5.2
is: How far a result may drift from the target before someone must act.
seen: Leadership accepts up to 2 hours of downtime a month for the portal, and no more.
near: Risk appetite
myth: It means the same as risk appetite.
truth: Appetite is the total risk a company will take on. This sets the limit around one target.
up: NIST CSF 2.0: Govern
src: secplus 5.2

## Qualitative risk assessment | process | S5.2
is: An educated guess that gives each risk a number from 1 to 10 or a label.
seen: Department heads rate each risk High, Medium or Low.
near: Quantitative risk assessment
myth: It gives a cost in money.
truth: That is quantitative. This gives a relative rating.
up: NIST CSF 2.0: Identify
src: secplus 5.2

## Quantitative risk assessment | process | S5.2
is: Puts money and probability on a risk so that costs can be compared.
seen: An analyst shows that a 30,000 control prevents 80,000 in expected yearly losses.
near: Qualitative risk assessment; Annualized loss expectancy
myth: It is always the better method.
truth: It needs reliable history and asset values, which many teams lack.
up: NIST CSF 2.0: Identify
src: secplus 5.2

## Exposure factor | concept | S5.2 S4.3
is: How much of an asset one incident would destroy, as a percentage of its value.
seen: A flood would ruin about 40 percent of the warehouse stock.
near: Annualized rate of occurrence; Single loss expectancy
myth: It is how often the incident happens.
truth: Frequency is the annualized rate of occurrence. This one is a percentage of value.
src: secplus 4.3

## Single loss expectancy | concept | S5.2
is: The money lost each time an incident happens: asset value times exposure factor.
seen: One server room fire would cost 50,000 of a 200,000 room.
near: Annualized loss expectancy; Exposure factor
myth: It already covers a whole year.
truth: It covers one event. Multiply by the yearly rate to get the annual figure.
src: secplus 5.2

## Annualized rate of occurrence | concept | S5.2
is: How many times an incident is expected to happen in a year.
seen: Records show the branch loses power about once every two years, so the figure is 0.5.
near: Exposure factor; Annualized loss expectancy
myth: It must be a whole number.
truth: Rare events give fractions. Once in ten years is 0.1.
src: secplus 5.2

## Guideline | concept | S5.1
is: General guidance that is voluntary and supports the mandatory documents.
seen: A note suggests, but does not require, sitting with your back to a wall when you work on a train.
near: Standard; Policy
myth: Ignoring one is a violation.
truth: It is voluntary. Policies, standards and procedures are not.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## Acceptable use policy | concept | S5.1 S5.6
is: Defines the actions users may perform on systems and network equipment.
seen: A guest accepts a page of rules before using the library's computers.
near: Policy
myth: It is only for new employees.
truth: It covers everyone who uses the systems.
up: NIST CSF 2.0: Govern
src: secplus 5.1

## GDPR | framework | S5.4
is: A regulation that includes a person's right to have their data erased.
seen: A shop in Manila sells to people in France, so a European law lets those customers have their data erased.
near: Regulation
myth: Data must be erased whenever someone asks.
truth: Some records must be kept, for example for tax law.
src: secplus 5.4

## Deterrent control | control | S1.1
is: Meant to discourage a threat actor from attempting an attack.
seen: Visible cameras and warning signs make a thief choose another building.
near: Preventive control; Directive control
myth: It stops an attack physically.
truth: It changes the attacker's mind. A lock is what stops them.
src: secplus 1.1

## Corrective control | control | S1.1
is: Restores systems or data after an incident.
seen: A damaged file is replaced from last night's backup.
myth: It is what stops the attack at the door.
truth: It works afterward, to repair and restore.
src: secplus 1.1

## Directive control | control | S1.1
is: Tells people what they must do.
seen: A posted procedure says visitors must be escorted at all times.
near: Deterrent control; Policy; Administrative control
myth: It enforces itself.
truth: It relies on people following it, so it needs other controls beside it.
src: secplus 1.1

## Operational control | control | S1.1
is: A safeguard that people carry out day to day.
seen: A guard checks badges at the start of every shift.
near: Administrative control; Physical control
myth: It must be a piece of software.
truth: It is about people and routines, such as training and log review.
src: secplus 1.1

## Time-of-day restriction | control | S4.6
is: Allows access only during set hours.
seen: A teller's account stops working at 7 pm.
near: Operational control
myth: It proves who is logging in.
truth: It limits when. It still needs authentication to know who.
src: secplus 4.6

## Risk owner | concept | S5.2
is: The person responsible for an asset and the risks to it.
seen: The head of sales signs off the fix for the customer database.
near: Data owner
myth: It is always the security team.
truth: The business side owns its risks. Security advises.
up: NIST CSF 2.0: Govern
src: secplus 5.2

## Data controller | concept | S5.4 S5.1
is: The party that decides why and how personal data is used.
seen: A clinic chooses what patient details to collect and why.
near: Data processor; Data owner
myth: It is whoever stores the data.
truth: Storage can be outsourced. The one who decides stays responsible.
src: secplus 5.1

## Data processor | concept | S5.4 S5.1
is: A party that handles personal data on someone else's instructions.
seen: A payroll company runs salaries using a client's staff list.
near: Data controller; Data custodian
myth: It may use the data for its own goals.
truth: It acts only on the controller's instructions.
src: secplus 5.1

## Data subject | concept | S5.4
is: The person whom personal data is about.
seen: A shopper asks what a store knows about their purchases.
myth: It means the topic of a file.
truth: It is always a person, and that person has rights.
src: secplus 5.4

## Right to be forgotten | concept | S5.4
is: A person's right to ask that their personal data be erased.
seen: A former customer writes in and asks for their account history to be deleted.
near: Data retention
myth: Every request must be granted at once.
truth: Legal duties to keep some records can come first.
src: secplus 5.4

## Single point of failure | concept | S3.4
is: A component with nothing to take over when it fails or is compromised.
seen: All automated responses stop because one platform is down.
myth: It is always a piece of hardware.
truth: It can be a platform, a supplier or one person.
src: secplus 4.7

## Mean time between failures | concept | S5.2
is: The average time until a component fails.
seen: A power supply is replaced early because its average life is nearly over.
near: Mean time to repair
myth: It tells you how long repairs take.
truth: That is mean time to repair. This one is about reliability.
src: secplus 5.2

## Mean time to repair | concept | S5.2
is: The average time to restore a failed component to service.
seen: Spare parts on site cut the average from a day to an hour.
near: Mean time between failures; RTO
myth: It is the most a business can tolerate.
truth: It is an average of what happens. The target is RTO.
up: NIST CSF 2.0: Recover
src: secplus 5.2

## Cold site | concept | S3.4
is: A backup location with space and power but no working equipment.
seen: After the fire, the team drives servers to an empty leased hall.
near: Warm site; Hot site
myth: It can take over within an hour.
truth: Recovery takes days or longer, which is why it is cheap.
up: NIST CSF 2.0: Recover
src: secplus 3.4

## Warm site | concept | S3.4
is: A backup location with equipment ready, where data still has to be brought up to date.
seen: Servers are racked and waiting, but last night's data must be loaded first.
near: Cold site; Hot site
myth: It runs in sync with the main site.
truth: A fully synced copy is a hot site.
up: NIST CSF 2.0: Recover
src: secplus 3.4

## Snapshot | concept | S3.4
is: A picture of a system or its data at one moment.
seen: Before a risky update, an admin saves the state of the virtual machine.
near: Replication
myth: It replaces backups.
truth: It often sits on the same storage, so one failure can take both.
src: secplus 3.4

## Replication | process | S3.4
is: Copying data to another place for resilience.
seen: A second storage unit always holds the same files as the first.
near: Snapshot
myth: It replaces backups.
truth: A deletion or infection is copied too. Backups let you go back in time.
src: secplus 3.4

## Whaling | attack | S2.2
is: A targeted form of phishing that goes after senior leaders.
seen: A chief executive receives a fake court notice with an attachment.
near: Spear phishing; Phishing; Business email compromise
myth: Leaders are too careful to be fooled.
truth: They are busy and have wide authority, which makes them good targets.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## Quishing | attack | S2.2
is: An image-based lure in which a QR code holds a malicious address.
seen: A poster in the lobby offers free Wi-Fi through a code.
near: Phishing
myth: A QR code is safe because it is only a picture.
truth: It holds a link you cannot read. Check the address before opening it.
up: MITRE ATT&CK: Initial Access
src: secplus 2.2

## SAML | protocol | S4.6
is: A standard for exchanging sign-in and access data between secure web domains.
seen: A company portal sends a travel site a signed statement in XML that says who the user is.
near: OpenID Connect; OAuth; Federation; Single sign-on
myth: It is a kind of encryption.
truth: It is a format for statements about a user, written in XML.
src: secplus 4.6

## OAuth | protocol | S4.6
is: Lets an app act on your behalf with limited access, without your password.
seen: You allow a calendar tool to read your events, and nothing else.
near: OpenID Connect; SAML
myth: It proves who you are.
truth: It grants access. OpenID Connect adds proof of identity on top.
src: secplus 4.6

## OpenID Connect | protocol | S4.6
is: An identity standard that lets systems from different vendors work together.
seen: A learning site lets people sign in with their email provider and receives a token that says who they are.
near: OAuth; SAML; Single sign-on
myth: It is the same as OAuth.
truth: OAuth grants access. This one adds who the user is.
src: secplus 4.6

## LDAP | protocol | S4.6
is: A protocol that lets applications look up entries in a directory.
seen: A phone system finds an extension in the company directory.
myth: Its traffic is encrypted by default.
truth: The basic form is plain text. The secure form uses port 636.
up: OSI model: Layer 7, Application
src: secplus 4.6

## Passkey | control | S4.6
is: A sign-in key kept on your device that works only on the real site.
seen: A fake login page asks for the credential, and the phone offers nothing.
near: Multifactor authentication
myth: It is a longer password.
truth: There is no secret to type, so there is nothing to phish.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Just-in-time access | control | S4.6
is: Gives high-level rights only when needed and removes them afterward.
seen: An engineer gets admin rights for two hours after a manager approves.
near: Privileged access management; Ephemeral credential; Least privilege
myth: It is only a faster way to become an admin.
truth: The point is that nobody keeps standing admin rights.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Rule-based access control | control | S1.2 S4.6
is: Assigns access through rules that a custodian defines.
seen: A rule closes the lab network to everyone after midnight.
near: Role-based access control; Attribute-based access control
myth: It is the same as role-based.
truth: Roles follow the job. Rules apply to everyone alike.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Identity proofing | process | S4.6
is: Verifying that a person is who they claim to be before issuing credentials.
seen: A bank checks a passport before it opens an online account.
near: Authentication
myth: A user repeats it at each sign-in.
truth: It happens once, before the account exists. Logins use authentication.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Password vaulting | control | S4.6
is: Keeps privileged passwords in a protected store that hands them out and changes them.
seen: An admin checks out the root password, and it changes an hour later.
near: Privileged access management; Secrets management
myth: It is a browser's saved password list.
truth: It adds approval, rotation and a record of who used what.
up: NIST CSF 2.0: Protect
src: secplus 4.6

## Ephemeral credential | concept | S4.6
is: A credential that expires on its own soon after it is issued.
seen: A build job gets a key that stops working after 15 minutes.
near: Just-in-time access
myth: It is a weak password.
truth: Its strength is its short life. A stolen one is soon useless.
src: secplus 4.6

## Biometrics | concept | S4.6
is: Sign-in with unique physical traits or patterns of behavior.
seen: A phone unlocks when it recognizes a face.
near: Authentication factor
myth: A stolen fingerprint can be reset like a password.
truth: It cannot be changed, so stored templates need strong protection.
src: secplus 4.6

## IPsec | protocol | S3.2 S1.4
is: A protocol suite that secures IP packets in transit, often for a VPN.
seen: Two office routers encrypt and check every packet they exchange, whatever program sent it.
near: VPN; TLS
myth: It works only for web traffic.
truth: It works at the network layer, so it covers any traffic.
up: OSI model: Layer 3, Network
src: secplus 1.4

## TLS | protocol | S3.2 S1.4
is: A protocol that protects data in transit between two applications.
seen: A mail server encrypts messages on their way to another server.
near: IPsec; Data in transit; HTTPS
myth: The padlock proves that a site is honest.
truth: It proves the link is encrypted. A fake site can have one too.
src: secplus 1.4

## Next-generation firewall | control | S3.2
is: A firewall that adds deeper inspection of applications and content.
seen: A rule lets staff read a social site but not post to it.
near: Firewall; Web application firewall; Intrusion prevention system; Unified threat management
myth: It decides by port alone.
truth: Older firewalls do that. This one looks at the application.
up: NIST CSF 2.0: Protect
src: secplus 3.2

## Unified threat management | control | S3.2
is: One box that combines a firewall, filtering and malware checks.
seen: A small branch replaces four appliances with one.
near: Next-generation firewall; Firewall
myth: One box is always safer.
truth: It is simpler to run, but its failure removes every protection at once.
src: secplus 3.2

## Proxy server | control | S3.2
is: Makes web requests on behalf of users so they can be filtered and logged.
seen: Staff browsers never contact websites themselves. One server fetches each page for them and logs the request.
near: Reverse proxy; Web filter
myth: It protects your public website.
truth: That is a reverse proxy, which sits in front of servers.
up: OSI model: Layer 7, Application
src: secplus 3.2

## Reverse proxy | control | S3.2
is: Routes requests from an external network to the correct internal server.
seen: Outside visitors only ever see one address. A server there passes each request to the right hidden web server.
near: Proxy server; Load balancer; Web application firewall
myth: It serves the staff inside.
truth: That is a forward proxy. This one fronts your servers.
up: OSI model: Layer 7, Application
src: secplus 3.2

## Load balancer | control | S3.2 S3.4
is: Spreads work across several servers.
seen: A device in front of three web servers sends each new visitor to the least busy one.
near: Reverse proxy; High availability
myth: It is only about speed.
truth: It also keeps a service up when one server fails.
src: secplus 3.2

## 802.1X | protocol | S3.2 S4.1
is: Makes a device prove itself before a network port or Wi-Fi lets it on.
seen: A visitor plugs into a wall socket and gets no network.
near: Network access control; RADIUS
myth: It encrypts all the traffic.
truth: It controls entry. Encryption is a separate step.
up: OSI model: Layer 2, Data link
src: secplus 3.2

## RADIUS | protocol | S4.1
is: A central server that provides authentication, authorization and accounting for connecting users.
seen: A switch asks one server whether a visitor's login is valid.
near: 802.1X
myth: It only checks passwords.
truth: It also sets what a user may do and records the session.
src: secplus 4.1

## Network access control | control | S4.5
is: Examines the state of an endpoint before it can connect.
seen: A visitor's laptop gets internet only, because it fails a check.
near: 802.1X
myth: It checks only the password.
truth: It also checks the device, such as its updates and antivirus.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Policy engine | concept | S1.2
is: The part of the policy decision point that evaluates policies to allow or refuse access.
seen: A request from a risky device is scored and refused.
near: Policy enforcement point; Policy administrator
myth: It drops the unwanted traffic by itself.
truth: It only decides. The enforcement point blocks.
src: secplus 1.2

## Policy administrator | concept | S1.2
is: Communicates policy decisions to start or end a connection.
seen: When a decision changes, the open session is ended.
near: Policy engine; Policy enforcement point
myth: It is a job title.
truth: In zero trust it is a component, not a person.
src: secplus 1.2

## Policy enforcement point | concept | S1.2
is: Receives the decision and starts, watches or ends the user's connection.
seen: A gateway closes a session the moment approval is withdrawn.
near: Policy engine; Policy administrator
myth: It judges each request on its own.
truth: The policy engine judges. This part only opens or closes the way.
src: secplus 1.2

## Elasticity | concept | S3.1
is: Quickly increasing or decreasing computing resources to meet demand.
seen: An online exam site doubles its servers for one morning.
myth: It is the same as scalability.
truth: Scalability is the ability to grow. This adjusts up and down with demand.
src: secplus 3.1

## Multi-cloud | concept | S3.1 S3.4
is: Spreading computing across several providers so that one failure can be tolerated.
seen: A company keeps its website with one provider and its backups with another.
near: Hybrid cloud
myth: Any mix of clouds is a hybrid cloud.
truth: Hybrid mixes private and public. This uses more than one provider.
src: secplus 3.4

## Fail-open | concept | S3.2
is: On failure, lets traffic or people through.
seen: The fire alarm sounds and the exit doors unlock.
near: Fail-closed
myth: It is always the wrong choice.
truth: It is right where safety or uptime matters most.
src: secplus 3.2

## Fail-closed | concept | S3.2
is: On failure, blocks traffic or access.
seen: A firewall crashes and nothing gets in or out.
near: Fail-open
myth: It is always the safest choice.
truth: For people behind a locked door in a fire, it is dangerous.
src: secplus 3.2

## Port security | control | S3.2 S4.1
is: A switch setting that limits which devices can use a port.
seen: The switch shuts a socket after a second laptop appears on it.
near: 802.1X; Disabling services
myth: It closes TCP ports on a server.
truth: It is about physical switch ports and device addresses.
up: NIST CSF 2.0: Protect
src: secplus 3.2

## SD-WAN | concept | S3.2
is: Connects far-apart sites through software that picks the best link.
seen: A branch moves calls to the mobile link when the main line slows.
near: SASE; Software-defined networking
myth: It is a type of encryption.
truth: It manages connections. Security features may be added on top.
src: secplus 3.2

## Software-defined networking | concept | S3.1
is: Runs a network from software by separating decisions from the devices that move traffic.
seen: An engineer changes forty switches from one console.
near: SD-WAN; Infrastructure as code
myth: It removes the need for hardware.
truth: Hardware still moves the packets. Software tells it how.
src: secplus 3.1

## Infrastructure as code | concept | S3.1
is: Builds systems from versioned definition files.
seen: A deleted environment is rebuilt in minutes from a file.
near: Software-defined networking; Version control
myth: A mistake affects only one server.
truth: One bad file can repeat a mistake everywhere, so files get reviewed and scanned.
src: secplus 3.1

## Serverless | concept | S3.1
is: Runs your code without you managing any server.
seen: A function resizes each uploaded photo, and nobody patches an operating system.
near: Microservices
myth: There are no servers at all.
truth: The provider runs them. You still own the code, its rights and its data.
src: secplus 3.1

## Microservices | concept | S3.1
is: An app built from small separate services.
seen: The shop's search breaks while its checkout keeps working.
near: Container; Serverless
myth: Smaller parts mean less to secure.
truth: Each service adds connections and logins that need protecting.
src: secplus 3.1

## Hypervisor | concept | S3.1 S2.3
is: Software that manages virtual machine operating systems, directly on hardware or on a host system.
seen: A lab laptop runs three test systems inside a window.
near: Virtual machine escape; Container
myth: Guests can never affect each other.
truth: An escape flaw can break the separation, so the host must be patched.
src: secplus 3.1

## Virtual machine escape | attack | S2.3 S3.1
is: Breaking out of a virtual machine to reach the host.
seen: Code inside a guest system starts reading files from the machine that hosts it.
near: Hypervisor
myth: It is how virtual machines share files.
truth: It is a serious flaw, because it can reach every other guest.
up: MITRE ATT&CK: Privilege Escalation
src: secplus 2.3

## Air gap | control | S3.1
is: Keeping a network physically separate from every other network.
seen: Files reach the plant's control room only on checked USB drives.
near: Network segmentation; Isolation
myth: Nothing can reach it.
truth: Removable media and visiting laptops still can.
up: NIST CSF 2.0: Protect
src: secplus 3.1

## Embedded system | concept | S3.1 S4.1
is: A computer built into a larger device for one job.
seen: A pump controller runs the same small program for fifteen years.
near: Internet of Things; Real-time operating system; Industrial control system
myth: It can be patched like a laptop.
truth: Many have little power and few updates, so the network must protect them.
src: secplus 3.1

## Real-time operating system | concept | S3.1 S4.1
is: A small system that must respond within a guaranteed time.
seen: A car's brake controller reacts within milliseconds, every time.
near: Embedded system
myth: Adding security tools is easy.
truth: Extra work can break its timing, so protection often sits outside it.
src: secplus 3.1

## CASB | control | S3.2
is: A service that enforces policy on cloud use, often delivered as part of SASE.
seen: A service between staff and their cloud apps stops an upload of client files to a personal account.
near: Data loss prevention; SASE
myth: It protects the office network.
truth: It watches the use of cloud services, wherever the user is.
src: secplus 3.2

## SNMP | protocol | S4.4
is: A protocol to monitor, manage and configure devices remotely, with traps for alerts.
seen: A switch sends an unrequested message when a fan stops.
myth: Every version encrypts its messages.
truth: Only version 3 adds encryption and strong authentication.
up: OSI model: Layer 7, Application
src: secplus 4.4

## SSH | protocol | S4.5
is: The secure choice of protocol for remote command access, used instead of Telnet.
seen: A review replaces an old remote login method with an encrypted one.
near: Telnet
myth: Encryption makes any password safe.
truth: Weak passwords can still be guessed. Keys are stronger.
up: OSI model: Layer 7, Application
src: secplus 4.5

## Telnet | protocol | S4.5
is: An insecure remote access protocol that should be replaced by SSH.
seen: A scan finds port 23 open on a warehouse device.
near: SSH
myth: It is fine inside the company network.
truth: Anyone on that network could read the login.
up: OSI model: Layer 7, Application
src: secplus 4.5

## HTTPS | protocol | S4.5
is: The secure version of HTTP, chosen to protect web data in transit.
seen: A site sends every visitor from port 80 to port 443.
near: TLS
myth: It protects data stored on the server.
truth: It protects data on its way. Storage needs its own encryption.
up: OSI model: Layer 7, Application
src: secplus 4.5

## Data in use | concept | S3.3
is: Data being processed in memory.
seen: A card number sits decrypted in memory for the second in which the payment is approved.
near: Data at rest; Data in transit
myth: Disk encryption covers it.
truth: It is decrypted while it is being worked on, which makes it the hardest state to protect.
src: secplus 3.3

## Data sovereignty | concept | S3.3
is: Data falls under the laws of the country where it is collected or processed.
seen: A bank must keep its records on servers inside the country.
myth: Encryption lets you ignore it.
truth: Location and law still apply to encrypted data.
src: secplus 3.3

## Trade secret | concept | S3.3
is: Valuable business knowledge that is protected by keeping it secret.
seen: Only four people at the bakery know the full recipe.
near: Intellectual property
myth: It must be registered to be protected.
truth: Protection comes from secrecy. Once it is out, it is gone.
src: secplus 3.3

## Intellectual property | concept | S3.3
is: Creations of the mind that someone owns, such as designs, code and brands.
seen: A company goes to court because a rival copied its app's artwork and code.
near: Trade secret
myth: It only means patents.
truth: It also covers copyright, trademarks and trade secrets.
src: secplus 3.3

## Key exchange | process | S1.4
is: Lets two sides agree on a secret key over an open channel.
seen: A browser and a server that have never met settle on a session key.
near: Asymmetric encryption
myth: The key itself is sent across.
truth: With Diffie-Hellman, each side works it out. The key never crosses the wire.
src: secplus 1.4

## Key escrow | process | S1.4
is: Keeps a copy of a key with a trusted party for authorized recovery.
seen: An employee leaves, and the company recovers their encrypted files.
myth: It is a backup of the data.
truth: It holds the key only, and the holder becomes a target.
src: secplus 1.4

## Trusted Platform Module | tool | S1.4
is: A chip in a computer that stores keys and checks startup.
seen: A chip on the motherboard holds the disk's key, so a stolen drive will not unlock in another laptop.
near: Hardware security module; Secure enclave
myth: It is a removable device for data centers.
truth: It is built into one machine. The shared appliance is an HSM.
src: secplus 1.4

## Hardware security module | tool | S1.4
is: A dedicated device that makes, stores and uses keys for many systems.
seen: A bank signs millions of payments inside a locked appliance.
near: Trusted Platform Module
myth: It is a chip in each laptop.
truth: That is a TPM. This one serves many systems and is built for volume.
src: secplus 1.4

## Secure enclave | tool | S1.4
is: A protected area inside a chip that handles secrets apart from the main system.
seen: A phone checks a fingerprint without giving it to any app.
near: Trusted Platform Module
myth: It is a hidden folder.
truth: It is separate hardware, so even the main system cannot read it.
src: secplus 1.4

## Key stretching | control | S1.4
is: Makes password hashing slow on purpose.
seen: A thief with a stolen database can test only a few guesses per second.
near: Salting; Hashing
myth: It makes the password longer.
truth: It makes each guess expensive. bcrypt, PBKDF2 and Argon2 do this.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Certificate revocation list | concept | S1.4
is: A published list of certificates cancelled before they expire.
seen: A leaked server key leads its issuer to add the serial number to a public file.
near: OCSP
myth: It lists expired certificates.
truth: Expired ones fail on their own. This is for those cancelled early.
src: secplus 1.4

## OCSP | protocol | S1.4
is: A protocol that looks up a certificate's revocation status in real time.
seen: A server staples a fresh status answer to its certificate.
near: Certificate revocation list
myth: It downloads the full list of revoked certificates.
truth: That is a revocation list. This asks about one certificate.
src: secplus 1.4

## Certificate signing request | process | S1.4
is: The file sent to an authority to get a certificate. It holds your public key and identity.
seen: An admin creates a key pair and submits one half with the company name.
near: Certificate authority
myth: It includes your private key.
truth: The private key never leaves you.
src: secplus 1.4

## Self-signed certificate | concept | S1.4
is: A certificate signed by its own owner instead of a trusted authority.
seen: A test server makes the browser warn that the issuer is unknown.
near: Root of trust; Certificate authority
myth: It does not encrypt.
truth: It encrypts, but nobody vouches for who is on the other end.
src: secplus 1.4

## Wildcard certificate | concept | S1.4
is: One certificate that covers a domain's subdomains.
seen: The shop, mail and help sites all use the same certificate.
myth: It covers every level below the domain.
truth: It covers one level, and one stolen key exposes all of them.
src: secplus 1.4

## Root of trust | concept | S1.4
is: The starting point that everything else in a chain relies on.
seen: A phone trusts a website because the top issuer is already on the phone.
near: Certificate authority; Self-signed certificate
myth: Any certificate can be one.
truth: It must be trusted in advance, so it is guarded the most.
src: secplus 1.4

## Blockchain | concept | S1.4
is: A shared ledger in which each block is tied to the one before it.
seen: Changing one old entry breaks every entry after it.
near: Hashing
myth: It keeps data secret.
truth: Public ones are readable by all. They protect integrity.
src: secplus 1.4

## Full-disk encryption | control | S1.4 S2.5
is: Encrypts everything on a drive.
seen: Everything on a laptop, including the operating system, stays unreadable until its owner unlocks it at startup.
near: Data at rest
myth: It protects files you email.
truth: It protects the device when it is off or locked, not files that leave it.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Downgrade attack | attack | S2.4 S1.4
is: Pushes a connection to use an older, weaker method.
seen: A client that supports modern encryption is talked into using an old version.
near: On-path attack
myth: Supporting the new version is enough.
truth: The old version must be switched off, or it can still be chosen.
src: secplus 2.4

## Collision attack | attack | S2.4 S1.4
is: Finds two inputs that give the same hash.
seen: A harmless contract and a harmful one share the same MD5 value.
near: Birthday attack
myth: It reverses a hash.
truth: It finds a match, and that breaks trust in signatures using weak hashes.
src: secplus 2.4

## Birthday attack | attack | S2.4
is: Uses probability to find any two matching hashes faster than expected.
seen: An attacker makes thousands of variants of two files until any pair matches.
near: Collision attack
myth: It guesses passwords from birth dates.
truth: The name comes from a probability puzzle about shared birthdays.
src: secplus 2.4

## Bollard | control | S1.2
is: A short, strong post that stops vehicles.
seen: Steel posts stand between the street and a glass lobby.
near: Fence
myth: It keeps people on foot out.
truth: People walk past. It is there for cars and trucks.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Access control vestibule | control | S1.2
is: An entry area that verifies people as they pass from one zone to another.
seen: A visitor waits in a small space while a guard checks the badge.
myth: It is a technical control.
truth: It is a physical one, because it is part of the building.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Fence | control | S1.2
is: A barrier that marks and slows entry to a site.
seen: Someone needs several minutes to climb into the yard, in view of a camera.
near: Bollard
myth: It keeps out anyone determined.
truth: It delays and deters. Cameras and guards do the rest.
up: NIST CSF 2.0: Protect
src: secplus 1.2

## Motion sensor | control | S1.2
is: Detects movement or a change in heat, sound or pressure.
seen: A light and an alarm go on when someone crosses the yard at night.
myth: It stops an intruder.
truth: It detects. Someone still has to respond.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Honeynet | tool | S1.2
is: A whole network of decoys built to study attackers.
seen: An intruder spends days exploring five fake servers.
near: Honeypot
myth: It is one fake computer.
truth: One decoy is a honeypot. This is several, connected.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Honeyfile | tool | S1.2
is: A fake file that raises an alarm when opened.
seen: Nobody should open passwords-2026.xlsx, and at 3 am somebody does.
near: Honeytoken
myth: It holds real data as bait.
truth: It is fake. Its value is the alert.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Honeytoken | tool | S1.2
is: A fake credential or record that raises an alarm when used.
seen: An unused API key placed in old code suddenly signs in.
near: Honeyfile
myth: It is given to real users.
truth: Nobody has a reason to use it, so any use is suspicious.
up: NIST CSF 2.0: Detect
src: secplus 1.2

## Dependency | concept | S1.3
is: Something another system needs in order to work.
seen: Updating the login service would break three apps, because they cannot run without it.
near: Impact analysis
myth: Only code libraries count.
truth: Services, networks and suppliers count too.
src: secplus 1.3

## Standard operating procedure | concept | S1.3
is: Written steps for doing a routine task the same way every time.
seen: Every shift follows the same nine steps to restart the billing server.
near: Procedure
myth: It is only for beginners.
truth: It keeps experts consistent too, above all under pressure.
src: secplus 1.3

## Legacy application | concept | S1.3 S2.3
is: Old software still in use that is hard to update.
seen: A payroll program runs only on an operating system from 2009.
near: End of life
myth: Old and working means safe.
truth: If fixes no longer come, isolate it and plan to replace it.
src: secplus 1.3

## Unskilled attacker | concept | S2.1
is: Someone who attacks with ready-made tools and little know-how.
seen: A teenager runs a downloaded script against random websites.
near: Hacktivist
myth: They are harmless.
truth: Public tools work well against unpatched systems.
src: secplus 2.1

## Cyber espionage | concept | S2.1
is: Secretly stealing information for a government or a competitor.
seen: Intruders copy research files quietly for eleven months.
near: Nation-state actor
myth: Victims always notice.
truth: Staying unseen is the goal, so there may be no damage to see.
src: secplus 2.1

## Disinformation | attack | S2.2
is: False information spread on purpose.
seen: Fake posts claim a bank has closed, and customers rush to withdraw.
myth: It is the same as misinformation.
truth: Misinformation is a mistake. This is deliberate.
src: secplus 2.2

## Impersonation | attack | S2.2
is: Pretending to be someone else to get access or information.
seen: A person in a courier vest asks the front desk to open the server room.
near: Pretexting; Brand impersonation; Business email compromise
myth: It only happens online.
truth: A uniform and a confident voice work in person too.
src: secplus 2.2

## Brand impersonation | attack | S2.2
is: Pretending to be a known company to gain trust.
seen: A message with a delivery firm's logo asks for a small customs fee.
near: Impersonation; Phishing; Typosquatting
myth: A real logo proves the sender.
truth: Anyone can copy a logo. Check the address.
src: secplus 2.2

## Typosquatting | attack | S2.2
is: Registers misspelled web addresses to catch mistakes.
seen: Someone types an extra letter and lands on a copy of the shop.
near: Brand impersonation
myth: The real company made a typo.
truth: The attacker bought the misspelling on purpose.
src: secplus 2.2

## Managed service provider | concept | S2.2 S3.1 S5.3
is: An outside company that runs IT for many clients.
seen: One breached support tool gives attackers a way into forty small firms.
myth: Outsourcing hands over the risk.
truth: You outsource the work. The impact of a breach is still yours.
src: secplus 2.2

## Open service port | concept | S2.2
is: A network port left open that attackers can probe and exploit.
seen: A test server still listens on a port that no one uses.
myth: Closing it needs a new firewall.
truth: Turning off the unneeded service closes it.
src: secplus 2.2

## Side loading | attack | S2.3
is: Installing apps from outside the official store.
seen: A free version of a paid app comes from a link in a chat group.
near: Jailbreaking
myth: It is only a problem on rooted phones.
truth: Some phones allow it with one setting, and the store's checks are skipped.
src: secplus 2.3

## Jailbreaking | attack | S2.3
is: Removing the built-in limits on a phone.
seen: A phone runs any app after its owner bypasses the maker's restrictions.
near: Side loading
myth: It makes the phone safer.
truth: It removes protections that keep apps apart. On Android it is called rooting.
src: secplus 2.3

## Memory injection | attack | S2.3
is: Puts malicious code into a running program's memory.
seen: A normal-looking process starts making network calls nobody wrote.
near: Buffer overflow; Fileless malware
myth: A file scan will find it.
truth: Nothing may touch the disk, so tools must watch behavior.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.3

## Firmware | concept | S2.3 S3.1
is: The software built into a device that starts its hardware.
seen: A router keeps a known hole in its built-in code, because only its maker can write the fix.
myth: A factory reset fixes flaws in it.
truth: Only an update from the maker does.
src: secplus 2.3

## Resource reuse | concept | S2.3
is: Leftover data in memory or storage handed to the next user.
seen: A customer rents a new virtual disk and finds pieces of another customer's files on it.
myth: Deleted means gone.
truth: It must be cleared before it is reassigned.
src: secplus 2.3

## Malicious update | attack | S2.3 S2.2
is: An update that carries harmful code.
seen: A trusted accounting tool installs a backdoor with its monthly patch.
near: Supply chain attack
myth: Updates from the vendor are always safe.
truth: Attackers can breach the vendor. Signing and staged rollout help.
up: MITRE ATT&CK: Initial Access
src: secplus 2.3

## Trojan | attack | S2.4
is: Malware disguised as something useful.
seen: A free PDF tool works fine and also opens remote access.
near: Worm; Virus
myth: It spreads by itself.
truth: It needs someone to run it. A worm spreads by itself.
src: secplus 2.4

## Worm | attack | S2.4
is: Malware that spreads across a network by itself.
seen: Dozens of computers are infected overnight, and nobody clicked anything.
near: Virus; Trojan
myth: It needs a host file.
truth: That describes a virus. This one moves on its own.
src: secplus 2.4

## Virus | attack | S2.4
is: Malicious code that attaches to a file and runs when the file does.
seen: Opening a shared spreadsheet infects every other spreadsheet on the machine.
near: Worm; Trojan
myth: It means any malware.
truth: It is one type. It needs a file to ride on.
src: secplus 2.4

## Spyware | attack | S2.4
is: Software that secretly watches what someone does.
seen: A phone app sends its owner's location to a stranger every hour.
near: Keylogger
myth: It always slows the device.
truth: Good spying is quiet.
up: MITRE ATT&CK: Collection
src: secplus 2.4

## Keylogger | attack | S2.4
is: Records every key a person types.
seen: A small plug between a keyboard and a PC stores passwords.
near: Spyware
myth: It is always software.
truth: It can be a tiny piece of hardware.
up: MITRE ATT&CK: Credential Access
src: secplus 2.4

## Logic bomb | attack | S2.4
is: Hidden code that waits for a condition before it acts.
seen: Files vanish the day after a developer's name leaves the payroll.
myth: It is a type of virus that spreads.
truth: It sits still until its trigger comes.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## Bloatware | concept | S2.4
is: Unwanted programs that come installed on a device.
seen: A new laptop arrives with nine trial apps nobody asked for.
near: Trojan; Spyware
myth: It is harmless clutter.
truth: Extra software means extra holes to patch.
src: secplus 2.4

## Fileless malware | attack | S2.4
is: Runs from memory and built-in tools instead of a saved file.
seen: An antivirus scan finds nothing, but a script tool keeps calling out.
near: Memory injection; Virus
myth: No file means no trace.
truth: Memory, command logs and behavior still show it.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.4

## Amplification attack | attack | S2.4
is: Uses other servers to turn a small request into a flood at the victim.
seen: Thousands of DNS replies hit a site that never asked anything.
near: Denial of service
myth: The replying servers were hacked.
truth: They may only be misconfigured. The attacker forged the victim's address.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## DNS poisoning | attack | S2.4
is: Plants a false answer so that a name leads to the wrong address.
seen: Staff type the bank's real address and land on a copy.
near: On-path attack
myth: The victim must have clicked a bad link.
truth: The name was right. The answer was wrong.
src: secplus 2.4

## Credential replay | attack | S2.4
is: Reuses captured login data to get in.
seen: A recorded login message is sent again an hour later and works.
myth: The attacker must know the password.
truth: They only need to repeat what was captured. One-time values stop it.
src: secplus 2.4

## Directory traversal | attack | S2.4
is: Uses paths such as ../ to read files outside the web folder.
seen: A log shows a request for ../../etc/passwd.
myth: It needs a login.
truth: A badly checked file name is enough.
up: OWASP Top 10: Broken access control
src: secplus 2.4

## Account lockout | concept | S2.4
is: An account blocked after too many failed logins.
seen: Forty accounts lock within two minutes at night.
near: Brute force; Password spraying
myth: It is always a forgotten password.
truth: Many at once point to password guessing.
src: secplus 2.4

## Concurrent session | concept | S2.4
is: One account in use from two places at once.
seen: A user is at their desk while the same account is active in another city.
near: Impossible travel
myth: It proves an attack.
truth: It may be a phone and a laptop. Check devices and places.
src: secplus 2.4

## Missing logs | concept | S2.4
is: A gap where records should be.
seen: A server has no entries between 2 and 4 am, and nothing was restarted.
near: Out-of-cycle logging
myth: No records means nothing happened.
truth: Attackers clear records. The gap is a sign in itself.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.4

## Out-of-cycle logging | concept | S2.4
is: Records that appear at unexpected times or match no known activity.
seen: The weekly report job shows up in the records on a Tuesday at 3 am.
near: Missing logs
myth: More records are always good.
truth: Odd timing can mean someone is using a normal job as cover.
src: secplus 2.4

## Resource consumption | concept | S2.4
is: A sudden drain on memory or processing power, which could indicate an attack.
seen: A web server runs out of memory within minutes of a strange request.
myth: It always means that more hardware is needed.
truth: It can also be an attack or malware, so look for the cause.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## Isolation | control | S2.5
is: Cuts a system off so that it cannot affect others.
seen: A machine that acts strangely is moved to a network with no exits.
near: Containment; Network segmentation; Air gap
myth: It cleans the machine.
truth: It stops the spread. Cleaning comes next.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Decommissioning | process | S2.5 S4.2
is: Removing a technology or service from live production.
seen: A retired app loses its server, its accounts and its firewall rules.
near: End of life; Data sanitization
myth: Switching a system off is enough.
truth: Its data, accounts and rules must go too.
src: secplus 2.5

## Host-based firewall | control | S2.5 S4.1
is: A firewall that runs on one computer.
seen: A laptop on hotel Wi-Fi refuses connections from other guests.
near: Firewall
myth: The office firewall makes it unnecessary.
truth: It protects the device anywhere, and from neighbors inside the office.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Disabling services | control | S2.5 S4.1
is: Turning off ports and services nobody needs.
seen: An admin switches off file sharing on a web server.
near: Hardening; Port security
myth: Unused means harmless.
truth: Anything that listens can be attacked.
up: NIST CSF 2.0: Protect
src: secplus 2.5

## Heat map | tool | S4.1
is: A picture of Wi-Fi signal strength across a floor.
seen: A colored floor plan shows that the Wi-Fi signal is strong in the parking lot.
myth: It shows where people stand.
truth: It shows signal, including where it leaks outside.
src: secplus 4.1

## BYOD | concept | S4.1
is: Staff use their own devices for work.
seen: A nurse checks the work schedule on a phone they bought with their own money.
near: COPE; CYOD
myth: The company can wipe the whole phone at will.
truth: Personal data is on it, so work data is usually kept in a separate container.
src: secplus 4.1

## COPE | concept | S4.1
is: The company owns the device and allows personal use.
seen: The company buys and manages the phone, but staff may keep family photos on it.
near: BYOD; CYOD
myth: Personal use means the employee owns it.
truth: The company owns and controls it.
src: secplus 4.1

## CYOD | concept | S4.1
is: Staff choose from a list of approved devices.
seen: A new hire picks one of three supported phones.
near: BYOD; COPE
myth: Any phone is fine.
truth: The short list keeps support and security manageable.
src: secplus 4.1

## Input validation | control | S4.1
is: Checks that data has the expected form before using it.
seen: A quantity field refuses anything that is not a number from 1 to 99.
myth: Checking in the browser is enough.
truth: Browser checks can be bypassed. The server must check too.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Secure cookie | control | S4.1
is: A cookie that is only sent over an encrypted connection.
seen: A session value never appears in traffic on open Wi-Fi.
myth: It encrypts what is stored in the cookie.
truth: It controls how it travels, not how it is stored.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Code signing | control | S4.1
is: A digital signature that shows who published software and that it is unchanged.
seen: A computer warns that an installer comes from an unknown publisher.
near: Digital signature
myth: Signed means safe.
truth: It proves origin and integrity. The publisher can still be careless or hacked.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Fuzzing | process | S4.3
is: Feeds random or broken input to a program to see what fails.
seen: A tool sends ten thousand odd files until the viewer crashes.
myth: It reads the source code.
truth: It tests the running program.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Bug bounty | process | S4.3
is: A program that rewards security researchers for uncovering flaws in products.
seen: A software maker pays for a report about a login flaw.
near: Responsible disclosure; Penetration testing
myth: It invites anyone to attack anything.
truth: Its rules say what may be tested and how to report.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Responsible disclosure | process | S4.3
is: Reports a flaw privately so it can be fixed before it is made public.
seen: A researcher emails the vendor and agrees to wait 90 days.
near: Bug bounty
myth: It means never publishing.
truth: Details usually come out after a fix or a deadline.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Threat feed | tool | S4.3
is: A stream of fresh data about current threats.
seen: A firewall gets a new list of bad addresses every hour.
myth: More of them is always better.
truth: Low-quality data adds false alarms.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## ISAC | concept | S4.3
is: A group in which one industry shares threat information.
seen: Banks warn each other about a new card skimmer.
near: Threat feed
myth: It is run by hackers for hire.
truth: It is a trusted circle of organizations in the same sector.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## Dark web | concept | S4.3
is: Sites that need special software and are not found by search engines.
seen: A monitoring service finds company logins for sale.
myth: Everything there is illegal.
truth: Much is, but it is also a source for spotting leaks.
src: secplus 4.3

## CWE | framework | S4.3
is: A system that classifies weaknesses by category.
seen: A developer looks up the general type behind a coding mistake.
near: CVE
myth: It identifies one flaw in one product.
truth: That is a CVE. This names the type of weakness.
up: NIST CSF 2.0: Identify
src: secplus 4.3

## SCAP | framework | S4.4
is: A set of standards that lets tools check systems in the same way.
seen: Two different scanners read the same policy file and agree.
near: Security benchmark
myth: It is a single scanner.
truth: It is a shared language for scanners and policies.
src: secplus 4.4

## Security benchmark | concept | S4.4 S4.1
is: A published guide to secure settings for a product.
seen: A team compares its servers with a public checklist and scores 82 percent.
near: Configuration baseline; SCAP
myth: It fits every company as it is.
truth: Some settings break apps, so test and record the exceptions.
src: secplus 4.4

## Agentless scanning | process | S4.4 S2.2
is: Checks systems over the network without installing anything on them.
seen: One scanner logs in to 200 servers each night.
myth: It sees more than installed software.
truth: It misses laptops that are offline during the scan.
up: NIST CSF 2.0: Identify
src: secplus 2.2

## SPF | protocol | S4.5
is: Lists which servers may send mail for a domain.
seen: A message fails because the sending server is not on the list.
near: DKIM; DMARC
myth: It checks that the text is unchanged.
truth: That is DKIM. This checks the sending server.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## DKIM | protocol | S4.5
is: An email authentication technique that validates the sending domain with a signature.
seen: A receiving server checks a signature against a key published in DNS.
near: SPF; DMARC
myth: It encrypts the message.
truth: It proves origin and integrity. The text stays readable.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Email gateway | control | S4.5
is: Checks incoming and outgoing mail for threats.
seen: An attachment is held back before it reaches the inbox.
myth: It makes training unnecessary.
truth: Some messages get through, so people still matter.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## DNS filtering | control | S4.5
is: Blocks access by refusing to resolve bad names.
seen: A malware site never loads, on any app, because its name gets no answer.
near: Web filter
myth: It checks each page.
truth: It works on whole domains. Web filters can judge single pages.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Web filter | control | S4.5
is: Controls which websites people can open.
seen: A blocked page explains that gambling sites are not allowed.
near: DNS filtering; Proxy server
myth: It only exists to stop slacking.
truth: It also blocks malware and phishing sites by reputation.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## File integrity monitoring | control | S4.5 S1.1
is: Raises an alert when an important file changes.
seen: An alarm fires when a system file changes outside the maintenance window.
near: Hashing
myth: It prevents the change.
truth: It detects the change. Someone must decide if it was expected.
up: NIST CSF 2.0: Detect
src: secplus 4.5

## Group Policy | tool | S4.5
is: Pushes settings to many Windows computers at once.
seen: Every PC in the domain gets the same screen lock on Monday.
myth: It works on any operating system.
truth: It is a Windows domain feature.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## SELinux | tool | S4.5
is: Adds strict, centrally set rules to what Linux programs may touch.
seen: A hacked web service still cannot read the home folders.
myth: It is a separate Linux version.
truth: It is a security layer that adds mandatory access control.
up: NIST CSF 2.0: Protect
src: secplus 4.5

## Technical debt | concept | S4.7
is: The future cost of quick fixes.
seen: An undocumented script breaks, and its author left two years ago.
myth: It is money owed to a vendor.
truth: It is rework you will pay for later in time and risk.
src: secplus 4.7

## Ticketing | process | S4.7
is: Recording an incident, alert or request that needs action.
seen: Each alert becomes a numbered case with an owner, so the night team can see what is still open.
myth: It is only for the help desk.
truth: Security teams use it to track who does what and when.
src: secplus 4.7

## E-discovery | process | S4.8
is: Finds and hands over electronic records for a legal case.
seen: Lawyers ask for every email about a contract from 2024.
near: Legal hold
myth: It is the same as investigating malware.
truth: It serves the legal process. The search is for relevant records.
src: secplus 4.8

## Evidence acquisition | process | S4.8
is: Gathering evidence with specialized tools, most volatile first.
seen: A responder uses a trusted tool to save the contents of memory.
near: Order of volatility; Chain of custody
myth: Copying files by hand is good enough.
truth: That can change dates and miss deleted data. Special tools avoid it.
up: NIST CSF 2.0: Respond
src: secplus 4.8

## Memorandum of understanding | concept | S5.3
is: A document that states what parties intend to do together.
seen: Two agencies write down that they plan to share threat data.
near: Memorandum of agreement
myth: It always binds like a contract.
truth: It is usually less formal. A contract sets firm duties.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Memorandum of agreement | concept | S5.3
is: A document that sets out what each party agrees to do.
seen: Two schools record who runs the shared network and who pays.
near: Memorandum of understanding
myth: It is the same as a memorandum of understanding.
truth: This one sets specific responsibilities, not only intent.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Master service agreement | concept | S5.3
is: The main contract with general terms for all future work.
seen: A client signs payment, liability and dispute terms once for five years.
near: Statement of work
myth: It lists the targets of one test.
truth: Details of one job go in a statement of work.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Statement of work | concept | S5.3
is: The details of one project: tasks, dates, deliverables and price.
seen: A page lists ten IP addresses, two weeks and one report.
near: Master service agreement
myth: It replaces the main contract.
truth: It sits under the main contract and covers one job.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Business partners agreement | concept | S5.3
is: Sets how partners share duties, profits and losses.
seen: Two firms agree to split income from a joint product.
myth: It is a non-disclosure agreement.
truth: It covers the partnership itself. Secrecy is a separate document.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Conflict of interest | concept | S5.3
is: A personal tie that could bias a decision.
seen: The person who picks the vendor is married to its owner.
myth: It is only a problem if someone cheats.
truth: It must be disclosed even if the choice is fair.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Security questionnaire | process | S5.3
is: Questions that a vendor answers about its security.
seen: A supplier fills in 80 answers about encryption and staff checks.
near: Vendor assessment
myth: The answers are proof.
truth: They are claims. Ask for evidence for the ones that matter.
up: NIST CSF 2.0: Govern
src: secplus 5.3

## Exemption | concept | S5.2 S4.3
is: A formal release from a requirement.
seen: A lab device is officially excused from the encryption rule.
near: Exception
myth: It is a quick way to skip a rule.
truth: It is approved and recorded, with a reason.
src: secplus 5.2

## Known environment | concept | S5.5
is: A penetration test in which the tester is given full information about the target.
seen: A team hands over its diagrams and source code before the test.
near: Partially known environment; Unknown environment
myth: It is cheating.
truth: It finds more in less time, although it is less like a real attack.
src: secplus 5.5

## Unknown environment | concept | S5.5
is: A penetration test in which the tester is given no prior information.
seen: A tester spends the first week finding out what the client owns.
near: Known environment; Partially known environment
myth: It finds the most flaws.
truth: It is the most realistic, but time goes into searching.
src: secplus 5.5

## Partially known environment | concept | S5.5
is: A penetration test in which the tester is given limited information.
seen: A tester gets a network range and one staff account.
near: Known environment; Unknown environment
myth: It is the same as having no information.
truth: It falls between the two, which saves time and keeps some realism.
src: secplus 5.5

## Active reconnaissance | process | S5.5
is: Gathers information by touching the target, so it can be noticed.
seen: A port scan shows up in the firewall's records.
myth: It is the same as attacking.
truth: It only collects information, but it still needs permission.
up: MITRE ATT&CK: Reconnaissance
src: secplus 5.5

## Situational awareness | concept | S5.6
is: Noticing what does not fit around you.
seen: An employee notices a stranger without a badge near the copy room and tells security.
myth: It is only for guards.
truth: Everyone in the building can notice.
src: secplus 5.6

## Operational security | concept | S5.6
is: Protects small details that an attacker could piece together.
seen: Staff check the background of a photo before posting it, so no badge or whiteboard gives details away.
myth: Only secret documents matter.
truth: Harmless details add up.
src: secplus 5.6

## Indicator of attack | concept | S2.4
is: An observation that points to malicious activity under way.
seen: Analysts see an account locked out again and again within minutes and treat it as an attempt under way.
myth: It is the same as an indicator of compromise.
truth: Compromise leaves evidence afterward. This shows an attack in progress.
up: NIST CSF 2.0: Detect
src: secplus 2.4

## Normal baseline | concept | S4.1
is: A record of secure settings and usual activity, gathered over time.
seen: A chart of a normal week makes Tuesday's spike stand out.
near: Configuration baseline
myth: It can be recorded in one day.
truth: It takes time to build and must be updated as things change.
up: NIST CSF 2.0: Detect
src: secplus 4.1

## Rogue device | concept | S4.1
is: An access point or other device on the network without approval.
seen: A worker plugs a home router into a wall socket for better Wi-Fi.
near: Evil twin; Shadow IT
myth: Only attackers bring them.
truth: Staff do it too, for convenience, and open the same hole.
src: secplus 2.2

## XDR | tool | S4.5
is: Collects and correlates data across servers, email, cloud and other network parts.
seen: An alert from email and one from a server are shown as one attack.
near: EDR; SIEM
myth: It is the same as EDR.
truth: EDR watches endpoints. This one covers more sources.
up: NIST CSF 2.0: Detect
src: secplus 4.5

## Signature-based detection | concept | S4.5
is: Looks for known patterns of attack.
seen: A tool names the exact malware family in a file.
myth: It catches new attacks.
truth: It misses anything it has no pattern for.
up: NIST CSF 2.0: Detect
src: secplus 4.5

## Playbook | process | S5.1
is: The response plan for one kind of incident.
seen: For one kind of incident, phishing, a page says who to call, what to block and in which order.
near: Incident response plan
myth: It is the same as a runbook.
truth: A runbook gives detailed steps for one task inside the plan.
up: NIST CSF 2.0: Respond
src: secplus 5.1

## Secrets management | control | S4.1
is: Stores keys and passwords in a protected service instead of in code.
seen: An app fetches its database password from a vault at startup.
near: Password vaulting
myth: A private code repository is safe enough.
truth: Code gets copied. Secrets in it get copied too.
up: NIST CSF 2.0: Protect
src: secplus 4.1

## Nessus | tool | S4.4
is: A tool that scans systems for vulnerabilities.
seen: An admin points this scanner at a new server and gets a list of its known weaknesses by severity.
myth: It fixes what it finds.
truth: It reports. Patching and settings are up to the team.
src: secplus 4.4

## Dictionary attack | attack | S2.4
is: Tries words from a list of likely passwords.
seen: A cracking tool works through a list of common words and finds Summer2026 in the first minute.
near: Brute force; Password spraying
myth: It tries every combination.
truth: That is brute force. This one uses a list.
up: MITRE ATT&CK: Credential Access
src: secplus 1.4
