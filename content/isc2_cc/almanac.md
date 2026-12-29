## Confidentiality | concept | C1.1
is: Viewing data is limited to the users, systems and processes that are authorized.
seen: A nurse with no reason to see it opens the medical chart of a patient on another ward.
myth: Confidential data only needs protection while it is stored.
truth: It also needs protection in transit and in use, with encryption and access control.
src: cc 1.1

## Integrity | concept | C1.1
is: Information stays accurate and is changed only in approved ways.
seen: Someone alters the amounts in a payment file before it reaches the bank.
myth: If nobody read the data, its integrity is safe.
truth: Data can be altered without being read. Integrity is about unapproved change, not viewing.
src: cc 1.1

## Availability | concept | C1.1
is: Systems, networks and data stay reliable and usable for authorized users when needed.
seen: A battery unit keeps the phone system running through a power cut.
myth: Backups alone keep a service available.
truth: Backups restore data later. Spare hardware and power keep the service up in the meantime.
src: cc 1.1

## Authentication | concept | C1.1
is: Proving that someone is who they claim to be.
seen: After typing a username, an employee enters a password and a code from a phone.
myth: Typing a username authenticates a user.
truth: A username only identifies. A password, token or fingerprint does the proving.
src: cc 1.1

## Authorization | concept | C1.1
is: Deciding what a verified user may do.
seen: A signed-in clerk opens the invoice folder but is refused the salary folder.
myth: Once a user has signed in, they are authorized for everything.
truth: Signing in proves identity. Permissions are a separate decision made for each resource.
src: cc 1.1

## Accounting | concept | C1.1
is: Recording what each user did, so actions can be traced later.
seen: An auditor checks which administrator changed a record last Tuesday.
myth: Accounting in AAA means tracking security costs.
truth: It means logging activity by user, such as sessions, commands and changes.
src: cc 1.1

## Non-repudiation | concept | C1.1
is: Evidence that stops someone from credibly denying an action they took.
seen: A manager claims they never approved a contract, but it carries their digital signature.
myth: A shared account still gives non-repudiation if logging is on.
truth: With a shared account, nobody can tell which person acted, so any of them can deny it.
src: cc 1.1

## Privacy | concept | C1.1
is: Rules for lawfully collecting, storing, using, sharing and disposing of personal information.
seen: A clinic shares patient emails with an advertiser without asking.
myth: Data that is locked away safely has no privacy problem.
truth: Securely stored data can still be collected or shared unlawfully.
src: cc 1.1

## Risk | concept | C1.2
is: The chance that a threat uses a weakness, combined with the harm that would follow.
seen: A team weighs how likely a flood is and what a day offline would cost.
myth: A vulnerability and a risk are the same.
truth: A vulnerability is a weakness. It becomes a risk when a threat could use it and cause harm.
src: cc 1.2

## Vulnerability | concept | C1.2
is: A weakness that could be used to cause harm.
seen: A web server is missing a patch that was released last year.
myth: A vulnerability always means the system has been attacked.
truth: It is only a weakness. Nothing has happened until a threat uses it.
src: cc 1.2

## Risk mitigation | process | C1.2
is: Adding controls to make a risk less likely or less harmful.
seen: After repeated account takeovers, a company turns on multifactor sign-in.
myth: Mitigation removes a risk completely.
truth: Controls reduce risk. What is left over is called residual risk.
src: cc 1.2

## Risk transfer | process | C1.2
is: Shifting the financial impact of a risk to another party.
seen: A company buys insurance that pays out after a data breach.
myth: Transferring a risk also hands over the responsibility for it.
truth: An insurer may pay some of the cost, but the organization stays accountable.
src: cc 1.2

## Risk acceptance | process | C1.2
is: Choosing to live with a risk because treating it costs more than it is worth.
seen: An owner signs a note agreeing to run an old printer that handles nothing sensitive.
myth: Ignoring a risk counts as accepting it.
truth: Acceptance is a recorded decision by someone with the authority to make it.
src: cc 1.2

## Risk avoidance | process | C1.2
is: Stopping the activity that creates a risk.
seen: A firm cancels a plan to store card numbers, so there is nothing to steal.
myth: Avoidance means adding a firewall in front of the risky system.
truth: That is mitigation. Avoidance means not doing the risky thing at all.
src: cc 1.2

## Policy | concept | C1.3
is: A high-level statement from leadership of what must be done.
seen: A one-page document says all company laptops must be protected, without saying how.
myth: A policy lists the exact steps for doing a task.
truth: Step-by-step instructions are a procedure. A policy sets direction.
up: NIST CSF 2.0: Govern
src: cc 1.3

## Standard | concept | C1.3
is: A mandatory, specific requirement that supports a policy.
seen: A document says every laptop must use AES-256 disk encryption.
myth: Standards are optional advice.
truth: Standards are mandatory. Optional advice is a guideline.
up: NIST CSF 2.0: Govern
src: cc 1.3

## Procedure | concept | C1.3
is: Step-by-step instructions for carrying out a task.
seen: A help desk follows a numbered list to reset a locked account.
myth: Procedures are written before policies exist.
truth: Policy comes first. Standards make it specific and procedures describe how to do it.
up: NIST CSF 2.0: Govern
src: cc 1.3

## Regulation | concept | C1.3
is: A rule set by a government body, with penalties for breaking it.
seen: A government agency fines a hospital for breaking a law on patient records.
myth: Following an industry framework always satisfies the law.
truth: Frameworks are usually voluntary. Legal rules apply whether or not a framework is used.
src: cc 1.3

## Technical control | control | C1.4
is: A safeguard enforced directly by hardware, software or firmware.
seen: Software on every laptop blocks unknown USB drives. No guard or written rule is involved.
myth: Technical and logical controls are two different categories.
truth: They are two names for the same category.
src: cc 1.4

## Administrative control | control | C1.4
is: Protection through rules, training and management decisions. Also called managerial.
seen: New staff must sign an acceptable use agreement and take a course.
myth: Administrative controls are the ones administrators configure on servers.
truth: They are policies, training and oversight. Server settings are technical controls.
src: cc 1.4

## Physical control | control | C1.4
is: A tangible device or barrier that protects buildings, hardware and staff.
seen: Bollards and a mantrap guard the data center entrance.
myth: Fire suppression and cooling are not security controls.
truth: They protect equipment and people, so they count as physical controls.
src: cc 1.4

## Preventive control | control | C1.4
is: Stops unauthorized activity or damage before it occurs.
seen: A lock, a blocked port and a password rule are listed together, because each one stops an incident before it starts.
myth: A security camera is mainly preventive.
truth: Reviewing its recording finds an event afterward, which is detective.
src: cc 1.4

## Detective control | control | C1.4
is: Identifies attacks, odd activity or policy violations while or after they occur.
seen: The morning review of camera footage and door logs shows that someone entered the server room at 2 a.m.
myth: A detective control also repairs what it finds.
truth: It raises the alert. Repair is the work of a corrective control.
src: cc 1.4

## Due care | concept | C1.5 C1.3
is: Acting as a reasonable person would to protect others.
seen: Once told about a leak, a manager patches the system that same week.
near: Due diligence
myth: Due care is the research done before making a decision.
truth: That is due diligence. Due care is doing the sensible thing.
up: NIST CSF 2.0: Govern
src: cc 1.5

## Due diligence | process | C1.5
is: Investigating and checking before and while making a decision.
seen: Before signing with a cloud vendor, a team reads its audit reports.
near: Due care
myth: One check before signing is all the diligence a vendor needs.
truth: It continues. Vendors change, so checks are repeated during the relationship.
up: NIST CSF 2.0: Govern
src: cc 1.5

## ISC2 Code of Ethics | framework | C1.5
is: Four ordered canons that members promise to follow, starting with protecting society.
seen: A certified professional must choose between an employer's wish and public safety.
myth: The duty to an employer comes first in the ISC2 canons.
truth: Society and the common good come first, then honor and legality, then principals, then the profession.
src: cc 1.5

## Code of conduct | concept | C1.5 C2.3
is: An organization's written rules for how its people should behave.
seen: New staff sign a document saying they will not accept gifts from suppliers.
myth: A code of conduct only matters if a law is broken.
truth: Breaking it can lead to discipline even when nothing illegal happened.
src: cc 1.5

## Zero trust | concept | C4.2
is: No user or device is trusted by default, and each request is checked.
seen: A laptop inside the office must still prove its identity and health to reach an app.
myth: Zero trust means nobody is ever given access.
truth: Access is given, but only after checking each request, and only for what is needed.
src: cc 4.2

## Defense in depth | concept | C4.2
is: Independent, overlapping controls on every layer, so that no single safeguard is critical.
seen: A stolen password fails because the endpoint and the app each check something else.
myth: Buying two firewalls from one brand is defense in depth.
truth: The layers should be independent and cover people, network, identity, apps and data.
src: cc 4.2

## Change management | process | C5.4
is: A controlled way to propose, assess, approve and record changes.
seen: A firewall rule is reviewed by a board before anyone touches the device.
myth: Urgent fixes can skip change management entirely.
truth: Emergency changes use a faster path, but they are still recorded and reviewed afterwards.
up: NIST CSF 2.0: Protect
src: cc 5.4

## GRC | framework | C2.1
is: Managing governance, risk and compliance together instead of as separate efforts.
seen: One team keeps a single register that links business goals, threats and legal duties.
myth: GRC is a product you install.
truth: Tools can help, but GRC is a way of coordinating decisions, risks and obligations.
up: NIST CSF 2.0: Govern
src: cc 2.1

## Security governance | concept | C2.1
is: How leadership sets direction for security and stays accountable for it.
seen: The board approves the security strategy and asks for a report each quarter.
myth: Governance is the daily running of security tools.
truth: That is management and operations. Governance sets direction and checks results.
up: NIST CSF 2.0: Govern
src: cc 1.6

## Compliance | concept | C2.1
is: Proof that an organization follows its laws, contracts and internal policies.
seen: An auditor asks for records that show access was reviewed each quarter.
myth: Being compliant means being secure.
truth: It shows that required rules are met. Real threats can still go beyond them.
up: NIST CSF 2.0: Govern
src: cc 2.1

## NIST Cybersecurity Framework | framework | C2.1
is: A voluntary framework built on six functions: Govern, Identify, Protect, Detect, Respond and Recover.
seen: A company groups all its security work under six headings, beginning with Govern.
myth: The NIST Cybersecurity Framework is a law that every company must follow.
truth: It is voluntary for most organizations, though some contracts and agencies require it.
src: cc 2.1

## Business continuity plan | process | C2.2
is: How the business keeps its key work going during a disruption.
seen: With the office flooded, staff take orders by phone from another site.
near: Disaster recovery plan
myth: Business continuity is about restoring servers.
truth: Restoring technology is disaster recovery. Continuity keeps the business working meanwhile.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Disaster recovery plan | process | C2.2
is: How IT systems and data are restored after a major disruption.
seen: Engineers rebuild the failed data center from last night's copies.
near: Business continuity plan
myth: A recovery plan works as long as it is written down.
truth: Plans that are never tested often fail. Testing finds the gaps.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Business impact analysis | process | C2.2
is: Finding which activities matter most and what losing them would cost over time.
seen: Managers rank services by how much an hour offline would hurt.
myth: A business impact analysis lists the ways an attacker could get in.
truth: It measures the effect of losing an activity, whatever the cause.
up: NIST CSF 2.0: Identify
src: cc 2.2

## RTO | concept | C2.2
is: The maximum target time to restore minimum working service after an outage.
seen: The payroll system is due back by 6 p.m., well inside its downtime limit.
near: RPO
myth: RTO may be longer than the maximum tolerable downtime.
truth: RTO must be shorter, or the business is harmed before recovery finishes.
up: NIST CSF 2.0: Recover
src: cc 2.2

## RPO | concept | C2.2
is: Recovery point objective: how much recent data you can afford to lose, measured in time.
seen: Copies are taken every hour because losing more than an hour of orders is unacceptable.
near: RTO
myth: A shorter RPO needs fewer backups.
truth: It needs more frequent ones, because less data may be lost between them.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Security awareness training | control | C2.3
is: Guidance that helps every employee recognize threats and report them.
seen: Posters, short alerts and drills remind all staff how to report a suspicious call.
myth: Awareness, training and education are the same thing.
truth: Awareness changes habits, training builds job skills, and education teaches theory.
up: NIST CSF 2.0: Protect
src: cc 2.3

## Phishing simulation | control | C2.3
is: A harmless fake lure sent to staff to measure and teach.
seen: Clicking a link opens a friendly page saying this was a practice run.
myth: Its goal is to catch and punish the people who click.
truth: Its goal is to learn and to raise reporting. Punishment makes people hide mistakes.
up: NIST CSF 2.0: Protect
src: cc 2.3

## Security culture | concept | C2.3
is: Shared habits and attitudes that make secure behavior normal.
seen: A junior employee stops a director at the door to ask for a badge, and is thanked.
myth: Culture is set by posters and slogans.
truth: People copy what leaders do and what gets rewarded.
up: NIST CSF 2.0: Govern
src: cc 2.3

## Passphrase | control | C2.3
is: A long secret made of several words, which is hard to guess and easy to remember.
seen: A user swaps an 8-character code for four unrelated words.
myth: A short password with symbols beats a long phrase of words.
truth: Length usually adds more strength than swapping letters for symbols.
up: NIST CSF 2.0: Protect
src: cc 1.1

## Key risk indicator | concept | C2.4
is: A measure that warns when a risk is rising.
seen: The count of overdue patches climbs for three months, before any incident.
near: Key performance indicator
myth: A key risk indicator reports how many incidents were handled last month.
truth: That looks back at performance. A risk indicator gives early warning.
up: NIST CSF 2.0: Govern
src: cc 2.4

## Key performance indicator | concept | C2.4
is: A measure of how well an activity is meeting its goal.
seen: A chart shows 96% of alerts were answered inside the target time.
near: Key risk indicator
myth: More indicators always give a clearer picture.
truth: A few that drive decisions beat dozens nobody acts on.
up: NIST CSF 2.0: Govern
src: cc 2.4

## Security dashboard | tool | C2.4
is: A live summary of key measures for a particular audience.
seen: Executives open one screen with five numbers and a trend for each.
myth: Every audience should see the same dashboard.
truth: Leaders need trends and business impact. Analysts need detail they can act on.
src: cc 2.4

## Trend analysis | process | C2.4
is: Comparing measures over time to see their direction.
seen: This quarter's click rate is set beside the last four quarters.
myth: One month's number is enough to judge a program.
truth: A single figure can be noise. Direction over time is more meaningful.
src: cc 2.4

## Risk register | tool | C2.4 C1.2
is: The record of identified risks, their owners and the decisions made about them.
seen: One list holds every known danger to the business, with its score, its owner and the decision made about it.
myth: The register is finished once every risk is written down.
truth: It is reviewed as controls and indicators change.
up: NIST CSF 2.0: Identify
src: cc 1.2

## Penetration testing | process | C5.5
is: An authorized, simulated attack that shows what a real attacker could achieve.
seen: With written permission, a hired team breaks into the shop's systems and reports exactly how it got in.
myth: A vulnerability scan and a penetration test are the same.
truth: A scan lists possible weaknesses. A test exploits them, within agreed limits, to show impact.
up: NIST CSF 2.0: Identify
src: cc 5.5

## Provisioning | process | C3.1
is: Creating an account and giving it the access a role needs.
seen: On day one, a new cashier gets a sign-in and the till application only.
myth: Copying a colleague's access is the safest way to set up a newcomer.
truth: That copies any extra rights too. Access should come from the role.
up: NIST CSF 2.0: Protect
src: cc 3.1

## Deprovisioning | process | C3.1
is: Removing access when someone leaves or changes role.
seen: An hour after a resignation takes effect, the person's sign-in stops working.
myth: Accounts of people who left can wait for the yearly review.
truth: Unused accounts are easy targets. They should be disabled promptly.
up: NIST CSF 2.0: Protect
src: cc 3.1

## Access review | process | C3.1
is: Regularly checking that people still need the access they have.
seen: Each quarter, managers confirm or remove every permission on their team.
myth: Access that was right when it was granted stays right.
truth: Roles change, and leftover rights build up unless someone checks.
up: NIST CSF 2.0: Protect
src: cc 2.4

## Privilege creep | concept | C3.1
is: Rights piling up as someone changes roles and nothing is taken away.
seen: After three job moves, an employee can still approve payments from the first one.
myth: Privilege creep is caused by attackers.
truth: It is usually ordinary job changes with no clean-up.
src: cc 3.1

## Role-based access control | control | C3.1 C3.2
is: Permissions belong to a job role, and people get them by holding that role.
seen: Everyone in Nursing can open charts, and moving to Billing swaps the rights.
near: Attribute-based access control; Discretionary access control; Mandatory access control
myth: In RBAC, each user is given permissions one by one.
truth: Permissions are attached to roles. Users are placed in roles.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Least privilege | concept | C3.2
is: Giving only the access needed for the job, and no more.
seen: An intern who writes one report can read one folder and nothing else.
myth: Trusted senior staff should have full access to save time.
truth: Any account can be stolen. Its rights decide how bad that is.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Separation of duties | control | C3.2
is: Splitting a sensitive task so no single person can complete it alone.
seen: One employee creates a payment and a different one must approve it.
myth: Separation of duties is about giving everyone fewer tasks.
truth: It prevents one person from committing and hiding fraud.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Mandatory access control | control | C3.2
is: The system decides access from labels on data and clearance of users.
seen: A user cleared for Secret cannot open a Top Secret file, even if its author agrees.
near: Role-based access control; Discretionary access control; Attribute-based access control
myth: With mandatory access control, file owners choose who gets in.
truth: That is discretionary. Under MAC, owners cannot override the labels.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Discretionary access control | control | C3.2
is: The owner of a resource decides who may use it.
seen: An employee shares a document they wrote with two colleagues.
near: Role-based access control; Mandatory access control; Attribute-based access control
myth: Discretionary access is the strictest model.
truth: It is flexible, but control rests on each owner's judgment.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Attribute-based access control | control | C3.2
is: Access depends on properties such as department, device, place and time.
seen: Finance staff may open the ledger only from a managed laptop during work hours.
near: Role-based access control; Mandatory access control; Discretionary access control
myth: Attribute-based access is another name for role-based access.
truth: A role can be one attribute, but ABAC weighs several, including context.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Multifactor authentication | control | C3.2
is: Requiring proof from two or more different categories: know, have or are.
seen: A password alone is refused until a hardware key is touched.
myth: A password and a security question make two factors.
truth: Both are something you know. Two factors must come from different categories.
up: NIST CSF 2.0: Protect
src: cc 1.1

## OSI model | framework | C4.1
is: Seven layers that describe how data moves across a network.
seen: A technician starts at the cable and works up to the application to find a fault.
myth: Routers work mainly at layer 2.
truth: Routers forward by IP address at layer 3. Switches work mainly at layer 2.
src: cc 4.1

## TCP | protocol | C4.1
is: A transport protocol that sets up a connection and confirms delivery.
seen: Two computers exchange SYN, SYN-ACK and ACK before sending a page.
near: UDP
myth: TCP is always faster because it is reliable.
truth: Confirming delivery adds overhead. UDP trades that for speed.
up: OSI model: Layer 4, Transport
src: cc 4.1

## UDP | protocol | C4.1
is: A transport protocol that sends without a handshake or delivery check.
seen: In a live call, a lost packet is skipped instead of sent again.
near: TCP
myth: No reply from a UDP port proves it is closed.
truth: Silence can mean open or filtered. A closed port often answers with an ICMP unreachable message.
up: OSI model: Layer 4, Transport
src: cc 4.1

## VPN | control | C4.1
is: An encrypted connection that carries private traffic across a public network.
seen: A branch office links to headquarters over the internet through an encrypted tunnel.
myth: A VPN makes the device at the far end safe.
truth: It protects the traffic on the way. An infected laptop is still infected.
src: cc 4.1

## Firewall | control | C4.1
is: A filter that checks traffic against packet rules and enforces network policy.
seen: A stateful filter allows a reply because it remembers the request that went out.
myth: A stateless firewall remembers each connection.
truth: Stateful firewalls track connections. Stateless ones judge each packet alone.
up: NIST CSF 2.0: Protect
src: cc 4.1

## WPA3 | protocol | C4.1
is: The current Wi-Fi security standard, which resists offline password guessing.
seen: An office replaces its wireless settings so captured handshakes cannot be cracked at home.
myth: Hiding the network name secures Wi-Fi.
truth: Hidden names are easy to discover. Strong encryption is what protects it.
src: cc 4.1

## Industrial control system | concept | C4.1
is: Operational technology, such as SCADA, that monitors and controls physical equipment.
seen: A plant places a buffer zone between its office network and its valves.
myth: Industrial systems should be patched as fast as office laptops.
truth: Safety and uptime come first, so changes are tested and isolation does much of the work.
src: cc 4.1

## Network segmentation | control | C4.2
is: Splitting a network into zones that isolate systems from each other.
seen: A breached kiosk cannot reach the database zone.
near: VLAN
myth: A flat network is easier to defend because there is only one of it.
truth: In a flat network one breach reaches everything.
up: NIST CSF 2.0: Protect
src: cc 4.2

## VLAN | control | C4.2
is: A logical network created on a switch, separate from others on the same hardware.
seen: Phones and laptops share one switch but cannot talk directly to each other.
near: Network segmentation
myth: Devices on different VLANs can talk freely because they share a switch.
truth: Traffic between VLANs must pass a router or firewall, where it can be filtered.
up: OSI model: Layer 2, Data link
src: cc 4.2

## DMZ | control | C4.2
is: A buffer network for public servers, kept apart from the internal one.
seen: The public website is reachable from outside, but it cannot open the staff database.
myth: Servers in a DMZ are trusted like internal ones.
truth: They face the internet, so the internal network should treat them with suspicion.
src: cc 4.2

## Shared responsibility model | concept | C4.3
is: The split of security duties between a cloud provider and its customer.
seen: The provider guards the building, but a customer left its storage open to everyone.
myth: Moving to the cloud makes security the provider's job.
truth: The customer always keeps some duties, such as its data and who can access it.
src: cc 4.3

## IaaS | concept | C4.3
is: Renting servers, storage and networks, and running your own operating systems on them.
seen: A team rents virtual machines and must patch the operating system itself.
near: PaaS; SaaS
myth: In IaaS, the provider patches your operating system.
truth: That is the customer's job. The provider looks after the hardware and virtualization.
src: cc 4.3

## PaaS | concept | C4.3
is: Renting a platform to run your code, with the operating system managed for you.
seen: Developers upload their application and never see a server to patch.
near: IaaS; SaaS
myth: With PaaS, the provider secures your application code.
truth: The provider secures the platform. Your code and data stay your duty.
src: cc 4.3

## SaaS | concept | C4.3
is: Using finished software over the internet, run by someone else.
seen: A school uses web-based email and only manages its own users and settings.
near: IaaS; PaaS
myth: A SaaS customer has no security duties.
truth: The customer still manages accounts, sharing settings and its own data.
src: cc 4.3

## Hybrid cloud | concept | C4.3
is: Combining private and public clouds that work together.
seen: Patient records stay on private servers while public servers handle busy days.
myth: Hybrid cloud means using two public providers.
truth: That is multicloud. Hybrid joins private and public environments.
src: cc 4.3

## Internet of Things | concept | C4.1
is: Connected devices with limited resources that often cannot run full security agents.
seen: Smart cameras are placed on their own segment because no agent fits on them.
near: Industrial control system
myth: Every connected device can run endpoint protection.
truth: Many lack the power for it, so they are isolated and monitored on the network.
src: cc 4.1

## Data classification | process | C5.1
is: Labeling data by sensitivity so it gets the right protection.
seen: Files are marked Public, Internal or Restricted, and each label has its own rules.
myth: Everything should be labeled at the highest level to be safe.
truth: Over-labeling slows work and people stop taking the labels seriously.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Data masking | control | C5.1
is: Hiding part of the data so it can be used without showing the real value.
seen: A support screen shows only the last four digits of a card.
myth: Masked data can always be reversed by the person viewing it.
truth: The viewer only gets the hidden form. The real value is not shown to them.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Data sanitization | process | C5.1 C5.4
is: Clearing leftover data at the end of its life by overwriting, erasing keys or destroying the media.
seen: Before old laptops are donated, every drive is overwritten and checked, so nothing on it can be recovered.
myth: Deleting files is enough before disposal.
truth: Deleting leaves the data behind. Sanitization removes what remains.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Symmetric encryption | concept | C5.1
is: The same key encrypts and decrypts. Fast, but the key must be shared safely.
seen: A backup is locked and unlocked with one shared AES key.
near: Asymmetric encryption
myth: Symmetric encryption is weaker because it uses one key.
truth: AES-256 is very strong. The hard part is sharing the key safely.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Asymmetric encryption | concept | C5.1
is: Encryption that uses a mathematically linked public key and private key.
seen: Two servers use an elliptic curve pair to begin a secure session.
near: Symmetric encryption
myth: Asymmetric encryption is the faster choice for large files.
truth: It is slower, so it usually protects a symmetric key that handles the bulk data.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Hashing | concept | C5.1
is: A one-way function that uses no key and produces a fixed-length digest.
seen: Two copies of a contract give different digests, so one was edited.
myth: Hashing hides data so it can be read later.
truth: A digest cannot be turned back. Encryption is what can be reversed with a key.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Digital signature | control | C1.1
is: A hash signed with a private key, which proves who sent something and that it is unchanged.
seen: An installer refuses an update because it was altered after the publisher released it.
near: Non-repudiation
myth: A digital signature keeps a message secret.
truth: It proves origin and integrity. The message itself can still be read.
up: NIST CSF 2.0: Protect
src: cc 1.1

## Quantum-resistant cryptography | concept | C5.1
is: Algorithms designed to hold up against attacks by quantum computers.
seen: A bank plans to replace RSA for records that must stay secret for 30 years.
myth: Nothing needs to change until large quantum computers exist.
truth: Attackers can store encrypted data now and decrypt it later, so long-lived secrets need planning.
src: cc 5.1

## Hot site | concept | C2.2
is: A fully equipped standby location, ready to take over almost at once.
seen: Within minutes of an outage, work continues in a second building with live copies.
myth: A cold site can take over as fast as a hot site.
truth: A cold site is mostly empty space. It needs equipment and data before it can work.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Asset inventory | process | C5.4
is: A current list of hardware, software and data, with an owner for each.
seen: When a flaw is announced, the team knows in minutes which 14 machines are affected.
myth: An inventory is only needed by accounting.
truth: You cannot patch, watch or protect something you do not know you have.
up: NIST CSF 2.0: Identify
src: cc 5.4

## End of life | concept | C5.4
is: The point when a vendor stops supporting a product, so no more fixes arrive.
seen: A flaw is found in an old operating system and no patch will ever come.
myth: Unsupported software is safe if it still works well.
truth: New flaws keep being found, and they stay open for good.
src: cc 5.4

## Configuration baseline | control | C5.4
is: The minimum acceptable security settings applied to every system of one type.
seen: Every new laptop starts from the same approved settings.
myth: A baseline and a guideline are both optional.
truth: A baseline is a required minimum. A guideline is advice.
up: NIST CSF 2.0: Protect
src: cc 5.4

## Nation-state actor | concept | C5.2
is: An attacker backed by a government, usually patient and well funded.
seen: Intruders stay hidden for a year in an energy firm and take only design documents.
near: Advanced persistent threat
myth: Nation-state actors only attack other governments.
truth: They also target companies, suppliers and research groups that hold something useful.
src: cc 5.2

## Organized crime | concept | C5.2
is: Attackers who run cybercrime as a business, for money.
seen: A gang offers a help desk to victims who are paying to unlock files.
myth: Criminal groups are mostly lone teenagers.
truth: Many are structured businesses with roles, suppliers and customer support.
src: cc 5.2

## Hacktivist | concept | C5.2
is: An attacker driven by a political or social cause.
seen: A company's home page is replaced with a protest message about its policies.
myth: Hacktivists are mainly after money.
truth: Attention for a cause is the goal, so defacement and leaks are common.
src: cc 5.2

## Phishing | attack | C2.3
is: Deceptive messages, now often written by AI, that lure people into unsafe actions.
seen: An email dressed up as a payroll notice asks staff to sign in on a page that steals their passwords.
near: Vishing; Smishing
myth: Phishing is easy to spot by its bad spelling.
truth: AI writes clean text, so check the sender and the request instead.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Vishing | attack | C2.3
is: Social engineering by voice call.
seen: A caller says they are from the bank and asks for the code you just received.
near: Phishing; Smishing
myth: A familiar number on the screen proves who is calling.
truth: Caller ID can be faked. Hang up and call a number you already trust.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Smishing | attack | C2.3
is: Deceptive text messages that push a link or a reply.
seen: A text says your parcel is on hold and asks you to pay a small fee by link.
near: Phishing; Vishing
myth: Text messages are safer than email because they need a phone number.
truth: Attackers send them in bulk, and small screens hide the real link.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Tailgating | attack | C5.5
is: Following an authorized person through a secure door.
seen: Someone carrying boxes smiles as an employee holds the door for them.
myth: Holding the door for a colleague is harmless good manners.
truth: Each person should badge in. Politeness is what the intruder counts on.
src: cc 5.5

## Ransomware | attack | C5.3
is: Malicious software that holds systems or files hostage for money.
seen: On a Friday night, shared folders lock and a payment demand appears.
myth: A connected backup is enough protection.
truth: Attackers lock connected backups too. One copy should be unchangeable or offline.
up: MITRE ATT&CK: Impact
src: cc 5.3

## Brute force | attack | C5.2
is: Guessing passwords one after another, often against exposed remote access.
seen: A remote desktop port open to the internet records thousands of guesses a day.
myth: Changing the port number stops guessing attacks.
truth: Scanners find the new port. Limit access, require MFA and lock out repeated failures.
up: MITRE ATT&CK: Credential Access
src: cc 5.6

## Denial of service | attack | C4.1
is: An attack that makes a system unavailable to the people who need it.
seen: A flood of half-open connections leaves no room for real customers.
near: Ransomware
myth: Denial of service attacks steal data.
truth: They hit availability. Data theft is a confidentiality problem.
up: MITRE ATT&CK: Impact
src: cc 5.5

## Threat intelligence | concept | C5.2
is: Evidence-based context about threats, gathered at strategic, operational and tactical levels.
seen: A government advisory lists addresses used in a current campaign.
myth: A list of bad addresses is all there is to threat intelligence.
truth: That is the tactical level. Leaders need trends, and responders need intent.
up: NIST CSF 2.0: Identify
src: cc 5.2

## Advanced persistent threat | concept | C5.2
is: A skilled group that gets in quietly and stays for a long time.
seen: A forgotten account has been used once a month for two years.
near: Nation-state actor
myth: Removing one infected laptop ends the intrusion.
truth: Such groups keep several ways in. You need the full scope before you clean up.
src: cc 5.2

## SIEM | tool | C5.2
is: A system that collects logs from many sources, links related events and raises alerts.
seen: A VPN sign-in from abroad and a door badge at home are tied together in one alert.
myth: Installing a SIEM gives good detection right away.
truth: It needs the right log sources, tuned rules and people to act on alerts.
up: NIST CSF 2.0: Detect
src: cc 5.2

## Vulnerability scan | process | C5.5
is: An automated check for known weaknesses.
seen: Overnight, a tool checks 200 machines and lists the 40 that miss a certain update, without breaking into any.
near: Penetration testing
myth: A clean scan proves a system is secure.
truth: It covers only what the tool knows and can reach. New and logic flaws are missed.
up: NIST CSF 2.0: Identify
src: cc 5.5

## Runbook | process | C5.3
is: Updated instructions that analysts follow during the first steps of triage.
seen: A new analyst opens the page for automated login attacks and works down it.
myth: A runbook can stay the same for years.
truth: It is updated as attacks change, or it sends people the wrong way.
up: NIST CSF 2.0: Respond
src: cc 2.5

## Incident response plan | process | C5.3
is: A rehearsed plan that limits damage, preserves evidence and speeds recovery.
seen: One written document names who leads, who calls the regulator and what happens in each phase once an attack is found.
near: Runbook
myth: Writing the plan is the hard part, so it does not need practice.
truth: An unpracticed plan fails under pressure. Rehearsals expose its gaps.
up: NIST CSF 2.0: Respond
src: cc 5.3

## Tabletop exercise | process | C5.3
is: Talking through a made-up incident to test a plan.
seen: Managers sit around a table and answer, "It is 6 p.m. and email is down. What now?"
myth: A tabletop exercise takes systems offline.
truth: It is a discussion. Nothing is touched.
up: NIST CSF 2.0: Respond
src: cc 5.3

## Containment | process | C5.3
is: Limiting an incident so it cannot spread.
seen: An infected laptop is cut off from the network but left switched on.
myth: The first step with an infected machine is to wipe it.
truth: Isolate it first. Wiping destroys evidence and may not stop the spread.
up: NIST CSF 2.0: Respond
src: cc 5.3

## Lessons learned | process | C5.3
is: A blameless review of root causes held soon after an incident.
seen: The group traces the outage to a missed alert and assigns a fix.
myth: The review should find out who is to blame.
truth: It is blameless, so people speak openly and the cause gets fixed.
up: NIST CSF 2.0: Identify
src: cc 5.3

## Alert triage | process | C5.2
is: Quickly sorting alerts by urgency and credibility.
seen: Of 60 new alarms, the one on the payment server is opened first.
myth: Alerts should be handled in the order they arrive.
truth: The likely harm decides. A new alert on a key system goes first.
up: NIST CSF 2.0: Respond
src: cc 5.6

## MITRE ATT&CK | framework | C5.2
is: A framework that maps how real adversaries behave, used to find gaps in detection.
seen: A team marks which techniques none of its alerts would catch.
near: Cyber Kill Chain
myth: ATT&CK lists the steps of an attack in fixed order.
truth: It maps tactics and techniques. The Cyber Kill Chain is the ordered model.
src: cc 5.2

## Cyber Kill Chain | framework | C5.2
is: A model that follows an attack through seven phases in order.
seen: Analysts line up an attack's seven phases and see that the email filter stopped it at the third one, delivery.
near: MITRE ATT&CK
myth: Defenders must stop every phase.
truth: Breaking any one phase can stop the intrusion.
src: cc 5.2

## Red team | concept | C5.5
is: People who play the attacker to test defenses.
seen: A hired group tries to reach the vault without telling the guards.
near: Penetration testing; Purple team; Blue team
myth: A red team's job is to list every vulnerability.
truth: It pursues a goal the way an attacker would, to test detection and response.
src: cc 5.5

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
src: cc 5.5

## Personally identifiable information | concept | C1.1
is: Any data that points to one person, alone or combined with other data.
seen: A sign-up sheet lists full names, birthdays and phone numbers.
near: Protected health information
myth: Only a passport or ID number counts.
truth: Harmless-looking details can identify someone once they are combined.
src: cc 1.1

## Protected health information | concept | C1.1
is: Health details that are tied to a specific person.
seen: A clinic's spreadsheet lists patients next to their diagnoses.
near: Personally identifiable information
myth: Only hospitals have to care about it.
truth: Insurers, clinics and the vendors who handle it for them carry duties too.
src: cc 1.1

## Authentication factor | concept | C1.1
is: A category of proof: knowledge, possession or inherence.
seen: A smart card counts as something you have, and a fingerprint counts as something you are.
near: Multifactor authentication
myth: A password and a security question make two factors.
truth: Both are knowledge, so they count as one.
src: cc 1.1

## Threat | concept | C1.2
is: Anything that could harm an asset, such as a person, an event or a failure.
seen: A typhoon is forecast to cross the city where the only data center sits.
near: Vulnerability; Risk
myth: It is the same as a weakness.
truth: A weakness is the gap. This is what could use the gap.
src: cc 1.2

## Exploit | concept | C1.2
is: The tool or technique that takes advantage of a weakness.
seen: A tester runs published code that turns an unpatched bug into a remote shell.
near: Vulnerability
myth: Every weakness comes with one.
truth: Many weaknesses never get a working one, which is why ranking matters.
src: cc 1.2

## Inherent risk | concept | C1.2
is: The exposure that exists before any controls are in place.
seen: A team scores a new payment site before adding a firewall, logging or backups.
near: Residual risk
myth: It is what is left at the end.
truth: It is the starting point. What is left after controls has its own name.
src: cc 1.2

## Residual risk | concept | C1.2
is: The exposure that remains after controls are working.
seen: After patching and MFA, the team records that a small chance of account theft remains.
near: Inherent risk; Risk acceptance
myth: Good controls bring it to zero.
truth: It never reaches zero. Leadership decides whether what remains is acceptable.
src: cc 1.2

## Risk tolerance | concept | C1.2
is: The acceptable deviation around one specific target.
seen: A team may run 5 percent over its patch deadline before it must explain.
myth: Risk tolerance and risk appetite mean the same thing.
truth: Appetite is the total risk leaders accept. Tolerance is the wiggle room around one target.
up: NIST CSF 2.0: Govern
src: cc 1.2

## Qualitative risk assessment | process | C1.2
is: Ranks risks with words or scales, such as low, medium and high.
seen: A workshop places each concern on a colored grid of likelihood and impact.
near: Quantitative risk assessment
myth: It is guesswork, so it has no value.
truth: It is fast and suits harms that are hard to price, such as reputation.
up: NIST CSF 2.0: Identify
src: cc 1.2

## Quantitative risk assessment | process | C1.2
is: An assessment that assigns monetary values and probabilities to risk.
seen: A yearly loss of 12,000 is set against a safeguard that costs 5,000.
near: Qualitative risk assessment
myth: Color-coded ratings make an assessment quantitative.
truth: Ratings are qualitative. Quantitative work needs money and rates.
up: NIST CSF 2.0: Identify
src: cc 1.2

## Exposure factor | concept | C1.2
is: The share of an asset's value that one event would take.
seen: A flood is expected to ruin a quarter of the archive.
near: Annualized rate of occurrence; Single loss expectancy
myth: Exposure factor says how often a loss happens.
truth: It says how much is lost. The yearly rate says how often.
src: cc 1.2

## Single loss expectancy | concept | C1.2
is: The cost of one event, found by multiplying asset value by exposure factor.
seen: A cart holds 10,000 worth of laptops. One theft would take half of them, so one event costs 5,000.
near: Exposure factor
myth: Single loss expectancy covers a whole year.
truth: It covers one event. Multiply by the yearly rate for the annual figure.
src: cc 1.2

## Annualized rate of occurrence | concept | C1.2
is: The expected number of times an event happens each year.
seen: A theft that happens every four years counts as 0.25.
near: Exposure factor
myth: The rate must be a whole number.
truth: Rare events have rates below one.
src: cc 1.2

## Guideline | concept | C1.3
is: Recommended advice that leaves room for judgment.
seen: A page of tips suggests ways to build a memorable passphrase.
near: Standard; Policy
myth: Ignoring it is a violation.
truth: It is optional. Policies, standards and procedures are the mandatory ones.
up: NIST CSF 2.0: Govern
src: cc 1.3

## Acceptable use policy | concept | C1.3
is: The rules for what people may do with company systems.
seen: New hires sign a page that bans personal crypto mining on work laptops.
near: Policy
myth: It only covers web browsing.
truth: It covers systems, accounts, devices and data.
up: NIST CSF 2.0: Govern
src: cc 1.3

## GDPR | framework | C1.3
is: The European law that protects personal data and gives people rights over it.
seen: A company in Manila must answer when a customer in Spain asks for a copy of their data.
near: HIPAA; Regulation
myth: It only applies to companies based in Europe.
truth: It follows the people. Handling EU residents' data can bring a foreign company into scope.
src: cc 1.3

## HIPAA | framework | C1.3
is: A binding United States law on safeguarding health records.
seen: A hospital is investigated after charts are found in a public bin.
near: GDPR; Protected health information; Regulation
myth: HIPAA is a voluntary best practice.
truth: It is law, so it is mandatory for the organizations it covers.
src: cc 1.3

## PCI DSS | framework | C1.3
is: An industry obligation, accepted by contract, for organizations that process payment cards.
seen: A cafe's bank requires proof that card readers are protected.
near: Regulation
myth: PCI DSS is a government law.
truth: It binds through contracts with the payment industry.
src: cc 1.3

## ISO/IEC 27001 | framework | C1.3 C2.1
is: The certifiable international standard for running a security management system.
seen: An auditor checks how a firm manages, reviews and improves its security program.
near: NIST Cybersecurity Framework
myth: It is a list of firewall settings.
truth: It is about managing security. Its companion, ISO/IEC 27002, explains the controls.
src: cc 2.1

## NIST Risk Management Framework | framework | C1.3 C2.1
is: Seven steps for choosing, checking and authorizing controls: prepare, categorize, select, implement, assess, authorize, monitor.
seen: A senior official signs off on a system before it goes live, based on assessed controls.
near: NIST Cybersecurity Framework
myth: It is another name for the CSF.
truth: The CSF describes outcomes. This one is a step-by-step process for a system.
src: cc 1.3

## CIS Controls | framework | C1.3
is: A ranked list of 18 practical safeguards, grouped by how mature an organization is.
seen: A small office starts with the first group: know your devices, software and accounts.
near: Security benchmark
myth: Every company must do all of them at once.
truth: Implementation groups let a small team begin with the essentials.
src: cc 1.3

## COBIT | framework | C2.1
is: A framework that separates governing IT from managing it.
seen: A board committee sets direction while IT management plans, builds and runs.
near: Security governance
myth: It is a technical hardening guide.
truth: It is about oversight and goals, not settings.
up: NIST CSF 2.0: Govern
src: cc 2.1

## Deterrent control | control | C1.4
is: Discourages someone from trying in the first place.
seen: A sign at the gate warns that the area is under camera surveillance.
near: Preventive control; Directive control
myth: It physically stops an intruder.
truth: It only changes their mind. Stopping them is the preventive control's job.
src: cc 1.4

## Corrective control | control | C1.4
is: Fixes damage and removes the cause after an incident.
seen: A team wipes an infected laptop and closes the hole that let the malware in.
near: Recovery control
myth: It works before the attack.
truth: It acts afterward. Preventive controls act before.
src: cc 1.4

## Directive control | control | C1.4
is: States the behavior, rules or instructions that personnel must follow.
seen: A sign points everyone to the evacuation route.
near: Deterrent control; Policy; Administrative control
myth: A directive control physically blocks people.
truth: It tells them what to do. Blocking is preventive.
src: cc 1.4

## Recovery control | control | C1.4
is: Brings operations back after a severe disruption.
seen: Staff switch the payroll system over to the alternate site after a fire.
near: Corrective control
myth: It is the same as fixing one infected machine.
truth: It restores whole services. Smaller repairs are corrective.
up: NIST CSF 2.0: Recover
src: cc 1.4

## Risk owner | concept | C2.1
is: The person accountable for one specific risk and its treatment.
seen: The register names the sales director as the person who answers for the outdated ordering system.
myth: The security team owns every risk.
truth: The business side that benefits from the activity usually owns it.
up: NIST CSF 2.0: Govern
src: cc 2.1

## Single point of failure | concept | C2.2
is: One part whose failure stops the whole service.
seen: The office has two servers but one internet line, and the line goes down.
myth: Only hardware can be one.
truth: A supplier or the one person who knows the system can be one too.
src: cc 2.2

## Maximum tolerable downtime | concept | C2.2
is: The longest outage the business can survive before serious harm.
seen: Leadership says the clinic cannot operate past 8 hours without records.
near: RTO
myth: IT picks it based on how fast it can restore.
truth: The business sets it, and the recovery time target must fit inside it.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Mean time between failures | concept | C2.2
is: The average running time between breakdowns. It measures reliability.
seen: A disk model runs about 90,000 hours before it needs repair.
near: Mean time to repair
myth: A high number means repairs are quick.
truth: It says how rarely things break, not how fast they are fixed.
src: cc 2.2

## Mean time to repair | concept | C2.2
is: The average time to fix a failed part and return it to service.
seen: Replacing a failed switch usually takes the team 45 minutes.
near: Mean time between failures; RTO
myth: It is a target set by leadership.
truth: It is measured from history. The target is the recovery time objective.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Full backup | process | C2.2
is: Copies everything every time.
seen: Restoring needs only one tape set, though the job ran all night.
near: Differential backup; Incremental backup
myth: It is always the best nightly choice.
truth: It restores simply but takes the most time and space.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Incremental backup | process | C2.2
is: Copies only what changed since the last backup of any kind.
seen: Nightly jobs finish in minutes, but Friday's restore needs Sunday's set and every night since.
near: Differential backup; Full backup
myth: It restores the fastest.
truth: It is the fastest to make. Restoring needs the whole chain.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Differential backup | process | C2.2
is: Copies everything that changed since the last full backup.
seen: Each night's job grows, but a restore needs only two sets.
near: Incremental backup; Full backup
myth: It resets after every run.
truth: It keeps growing until the next full backup.
up: NIST CSF 2.0: Protect
src: cc 2.2

## 3-2-1 rule | process | C2.2
is: Keep three copies, on two kinds of media, with one off site.
seen: Files live on a server, a local drive and a cloud vault in another region.
myth: Three copies in one room is enough.
truth: One fire or one ransomware run can reach everything in one place.
up: NIST CSF 2.0: Protect
src: cc 2.2

## Cold site | concept | C2.2
is: A recovery location with space, power and cooling, but no live servers.
seen: Recovery takes weeks because the hardware must be ordered first.
near: Warm site; Hot site
myth: A cold site is the fastest way back.
truth: It is the cheapest and slowest. A hot site is the fastest.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Warm site | concept | C2.2
is: A recovery location with hardware and links ready, waiting for recent data to be restored.
seen: Staff load yesterday's copy and reopen the next morning.
near: Cold site; Hot site
myth: A warm site takes over instantly.
truth: It needs hours to days while data is restored.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Replication | process | C2.2
is: Keeps copying data to another system so that it stays current.
seen: A database in a second city receives every change within seconds.
myth: It protects against deletions.
truth: It copies mistakes and encryption too. Backups let you go back in time.
src: cc 2.2

## Blame-free reporting | concept | C2.3
is: A culture in which people can report their own mistakes without fear.
seen: Someone clicks a bad link, tells the help desk within a minute and is thanked for it.
near: Security culture
myth: It lets careless people off the hook.
truth: It buys time. Early reports shrink incidents, and fear hides them.
src: cc 2.3

## Whaling | attack | C2.3
is: Phishing aimed at top executives.
seen: The chief financial officer gets a tailored message about a secret merger payment.
near: Phishing
myth: It is any large phishing campaign.
truth: Size is not the point. The target is.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Quishing | attack | C2.3
is: Phishing that hides its link in a QR code.
seen: A sticker on a parking meter leads to a fake payment page.
near: Phishing
myth: A code printed on paper is safe.
truth: Anyone can print a sticker. Check the address before entering anything.
up: MITRE ATT&CK: Initial Access
src: cc 2.3

## Baiting | attack | C2.3
is: Leaves something tempting so that the victim does the work.
seen: A free movie download turns out to carry malware.
myth: It always involves conversation.
truth: There is no need to talk to anyone. Curiosity does it.
src: cc 2.3

## Piggybacking | attack | C2.3 C5.5
is: Getting through a secure door because an employee knowingly lets you in.
seen: A worker holds the door for someone who says they forgot their badge.
near: Tailgating
myth: It is the same as tailgating.
truth: In tailgating nobody notices or agrees. Here someone helps.
src: cc 2.3

## Key control indicator | concept | C2.4
is: Shows whether one control works as it should.
seen: A chart tracks that 97 percent of laptops run the endpoint agent.
near: Key performance indicator; Key risk indicator
myth: It measures business growth.
truth: It answers one question: is this safeguard operating?
up: NIST CSF 2.0: Govern
src: cc 2.4

## Executive scorecard | concept | C2.4
is: A short summary that ties security to business goals for leaders.
seen: One page shows green, amber and red against four company goals.
near: Security dashboard
myth: It should list every alert.
truth: Leaders need trends and decisions. Live alerts belong on an analyst's screen.
up: NIST CSF 2.0: Govern
src: cc 2.4

## Model drift | concept | C2.2 C2.4
is: An AI model getting less accurate as the real world changes.
seen: A fraud model trained two years ago starts missing new scams.
near: Model poisoning
myth: It only happens after an attack.
truth: It happens by itself, so models need monitoring and a fallback.
src: cc 2.5

## SCIM | protocol | C3.1
is: A standard for creating, updating and removing accounts across apps automatically.
seen: HR marks a leaver, and their accounts disappear from ten cloud apps.
near: SAML; Provisioning; Deprovisioning
myth: It signs people in.
truth: It manages accounts. Signing in is the job of SAML or OpenID Connect.
src: cc 3.1

## SAML | protocol | C3.1
is: An XML standard that passes sign-in results from an identity provider to an app.
seen: A partner portal accepts a signed statement from your company's login page.
near: OpenID Connect; OAuth
myth: It sends your password to the app.
truth: The app gets a signed statement and never sees the password.
src: cc 3.1

## OAuth | protocol | C3.1
is: A standard that gives third-party apps access tokens for a resource without proving who the user is.
seen: A photo printing site gets a token for one album.
near: OpenID Connect; SAML
myth: OAuth by itself signs users in.
truth: It covers authorization. OpenID Connect adds identity on top.
src: cc 3.1

## OpenID Connect | protocol | C3.1
is: Adds proof of identity on top of OAuth.
seen: A site lets you sign in with an existing account and gets your verified email.
near: OAuth; SAML
myth: It replaces OAuth.
truth: It is a layer that runs on top of it.
src: cc 3.1

## Kerberos | protocol | C3.1
is: Uses time-limited tickets to sign people in across a network.
seen: After one morning login, a worker opens file shares without typing a password again.
myth: It sends the password to each server.
truth: Servers accept tickets, which is why stolen tickets matter.
src: cc 3.1

## LDAP | protocol | C3.1 C4.1
is: The protocol for looking up users and groups in a directory, on port 389.
seen: A printer queries the directory for a list of staff email addresses.
myth: It is encrypted by default.
truth: Plain traffic is readable. LDAPS on port 636 adds TLS.
up: OSI model: Layer 7, Application
src: cc 3.1

## Passkey | control | C2.3 C3.1
is: A phishing-resistant credential that replaces the password with a cryptographic key.
seen: A user approves a sign-in with their face, and no password is sent.
near: Passphrase; Multifactor authentication
myth: A passkey can be typed into a fake site by mistake.
truth: There is nothing to type, and it answers only to the real site.
up: NIST CSF 2.0: Protect
src: cc 2.3

## Just-in-time access | control | C3.2
is: Temporary elevated access that ends by itself and leaves a record of its approval.
seen: A database admin's rights expire when the change is done.
near: Least privilege
myth: Temporary rights do not need duty rules.
truth: Even short-lived rights can combine in unsafe ways, so conflicts are still checked.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Need to know | concept | C3.2
is: Limits records to people whose current work requires them.
seen: Two agents hold the same clearance, but only the one working on the case can open its file.
near: Least privilege; Mandatory access control
myth: A high enough rank opens everything.
truth: Clearance is not enough. The task must require it.
src: cc 3.2

## Implicit deny | concept | C3.2 C4.1
is: Blocks anything that no rule allows.
seen: A new app fails until someone adds a firewall rule for it.
myth: It needs a rule for each bad thing.
truth: It is the reverse: list the good, and the rest is blocked.
src: cc 3.2

## Rule-based access control | control | C3.2
is: Allows or blocks by fixed rules, such as time, port or address.
seen: A router drops all traffic from outside the branch network range.
near: Role-based access control; Attribute-based access control
myth: It is the same as role-based access control.
truth: Roles follow a person's job. Rules apply to everyone who matches.
up: NIST CSF 2.0: Protect
src: cc 3.2

## Identity proofing | process | C3.1
is: Confirming someone's real identity, usually with documents, before an account is created.
seen: A new remote worker shows a government ID on a video call before their login is made.
near: Authentication
myth: It happens at every login.
truth: It happens once, before the account exists. Logging in is authentication.
up: NIST CSF 2.0: Protect
src: cc 3.1

## Password vaulting | control | C3.1
is: Storing admin, root and service credentials in a system that rotates and records their use.
seen: A session on the main server is recorded after the vault signs the admin in.
myth: A shared spreadsheet with a password is a vault.
truth: A vault controls, rotates and logs every use.
up: NIST CSF 2.0: Protect
src: cc 3.1

## Service account | concept | C3.1
is: An identity used by software instead of a person.
seen: A backup tool signs in every night with an account nobody has reviewed in years.
myth: It is safe because no human uses it.
truth: These accounts often hold too many rights and are rarely checked.
src: cc 3.1

## Biometrics | concept | C1.1
is: Proof of identity from a body trait or behavior.
seen: A door opens after it reads the pattern of an iris.
near: Authentication factor
myth: It can be reset like a password.
truth: A fingerprint cannot be changed, so stored templates need strong protection.
src: cc 1.1

## IPv6 | protocol | C4.1
is: The newer internet address format, with 128-bit addresses.
seen: A server's address is written as 2001:db8::25, with letters, digits and colons.
myth: It is only IPv4 with more digits.
truth: It has its own headers and features, and it needs its own firewall rules.
up: OSI model: Layer 3, Network
src: cc 4.1

## Private IP address | concept | C4.1
is: An address for internal use that is not routed on the internet.
seen: Every office laptop has an address that starts with 192.168.
myth: It makes a device safe.
truth: It only affects routing. Malware inside the network can still reach it.
up: OSI model: Layer 3, Network
src: cc 4.1

## IPsec | protocol | C4.1
is: Protects IP traffic between two points, often to join two sites.
seen: Two branch routers authenticate and encrypt every packet that passes between their sites, whatever app sent it.
near: VPN; TLS
myth: It always hides the original addresses.
truth: Tunnel mode hides them. Transport mode protects only the contents.
up: OSI model: Layer 3, Network
src: cc 4.1

## TLS | protocol | C4.1 C1.1
is: Encrypts traffic between an app and a server, as in HTTPS.
seen: A mail app and its server agree on keys first, and only then exchange messages that nobody on the path can read.
near: IPsec; HTTPS
myth: The padlock means the site is honest.
truth: It means the link is private. A scam site can have a certificate too.
src: cc 4.1

## Next-generation firewall | control | C4.1
is: A firewall that also recognizes apps and blocks known attacks.
seen: A rule allows video meetings but blocks file sharing on the same port.
near: Firewall
myth: It only filters by port number.
truth: It looks inside the traffic. Filtering by port alone is the older kind.
up: NIST CSF 2.0: Protect
src: cc 4.1

## Proxy server | control | C4.1
is: An application-layer middleman that relays requests between clients and servers.
seen: A site sees the middleman's address instead of the user's.
myth: A proxy and a packet filter work on the same layer.
truth: A packet filter reads addresses and ports. A proxy understands the application.
up: OSI model: Layer 7, Application
src: cc 4.1

## 802.1X | protocol | C4.1
is: Port-based access control that checks each account through a RADIUS server.
seen: One employee leaves, and only that person's Wi-Fi access is removed.
near: RADIUS
myth: One shared Wi-Fi password gives the same control.
truth: A shared password cannot be withdrawn from one person.
up: OSI model: Layer 2, Data link
src: cc 4.1

## RADIUS | protocol | C4.1
is: A central server that checks logins for network access and records them.
seen: Wi-Fi access points pass each user's login to one server.
near: 802.1X
myth: It is a type of Wi-Fi encryption.
truth: It handles authentication, authorization and accounting.
src: cc 4.1

## Microsegmentation | control | C4.2
is: Puts a boundary around each workload, even inside the same network.
seen: A hacked web server cannot reach the database next to it.
near: Network segmentation; VLAN; Zero trust
myth: It is another word for VLANs.
truth: VLANs split a network into groups. This filters between single workloads.
up: NIST CSF 2.0: Protect
src: cc 4.2

## Policy engine | concept | C4.2
is: The zero trust part that decides whether to allow a request.
seen: One part of a zero trust design weighs identity, device health and risk, then answers yes or no to each request.
near: Policy enforcement point; Policy administrator
myth: It blocks the traffic itself.
truth: It only decides. The enforcement point does the blocking.
src: cc 4.2

## Policy administrator | concept | C4.2
is: The zero trust part that carries a decision to the gate and opens or closes the session.
seen: Once a request is approved, one part of a zero trust design tells the gate to open the session.
near: Policy engine; Policy enforcement point
myth: It is a person who writes policies.
truth: It is a component that passes the decision on.
src: cc 4.2

## Policy enforcement point | concept | C4.2
is: The zero trust gate that lets a request through or stops it.
seen: A gateway in front of the payroll app drops an unapproved session.
near: Policy engine; Policy administrator
myth: It makes the decision.
truth: It carries out a decision made by the policy engine.
src: cc 4.2

## Elasticity | concept | C4.3
is: The ability to grow or shrink cloud resources quickly with demand.
seen: A ticket site adds servers for one hour of sales and drops them after.
near: Measured service
myth: It means the cloud never fails.
truth: It is about matching demand, not about uptime.
src: cc 4.3

## Resource pooling | concept | C4.3
is: A provider serving many customers from shared equipment.
seen: Two rival companies run on the same physical host without knowing it.
myth: Customers can see each other's data.
truth: Isolation keeps tenants apart, even on shared hardware.
src: cc 4.3

## Measured service | concept | C4.3
is: Cloud use that is metered and usually billed by what you consume.
seen: The bill jumps after someone leaves a large server running all weekend.
near: Elasticity
myth: Cloud costs are always fixed.
truth: Use is metered, so a sudden bill can even be a sign of abuse.
src: cc 4.3

## Private cloud | concept | C4.3
is: Cloud infrastructure used by one organization only.
seen: A ministry runs its own cloud that no other body can use.
near: Public cloud; Hybrid cloud
myth: It must sit in the company's building.
truth: A provider can host it. What matters is that only one organization uses it.
src: cc 4.3

## Public cloud | concept | C4.3
is: Cloud services that a provider offers to anyone.
seen: A startup rents servers with a credit card in five minutes.
near: Private cloud; Community cloud
myth: Everything in it is visible to the public.
truth: The service is open to all customers. Your data is only as open as you set it.
src: cc 4.3

## Community cloud | concept | C4.3
is: A cloud shared by organizations with the same needs.
seen: Several hospitals share one platform built for health rules.
near: Public cloud; Private cloud
myth: It is free and run by volunteers.
truth: It is a private arrangement among members with common requirements.
src: cc 4.3

## Multi-cloud | concept | C4.3
is: Using more than one cloud provider side by side.
seen: An app keeps running on a second provider while the first has an outage.
near: Hybrid cloud
myth: It is the same as hybrid cloud.
truth: Hybrid joins different types, such as private and public. This is several providers.
src: cc 4.3

## Hypervisor | concept | C4.3
is: The layer that runs virtual machines and keeps them apart.
seen: One physical server runs twelve separate systems, and a layer of software shares the hardware among them.
myth: Virtual machines can never affect each other.
truth: A flaw in this layer can let an attacker escape to the host.
src: cc 4.3

## DHCP | protocol | C4.1
is: Hands out IP addresses to devices, on UDP ports 67 and 68.
seen: A phone joins the Wi-Fi and gets an address by itself.
myth: It checks who the device belongs to.
truth: It trusts anyone who asks, so a rogue server can hand out bad settings.
up: OSI model: Layer 7, Application
src: cc 5.6

## DNS | protocol | C4.1
is: Turns names into addresses, on port 53.
seen: Websites stop opening by name, but still open when staff type the numeric address.
myth: It only uses UDP.
truth: TCP 53 carries large replies and zone transfers.
up: OSI model: Layer 7, Application
src: cc 4.1

## NTP | protocol | C4.1
is: Keeps clocks in sync, on UDP port 123.
seen: Two servers' logs disagree by four minutes until their clocks are fixed.
myth: Clocks have nothing to do with security.
truth: Logs, tickets and evidence all depend on matching time.
up: OSI model: Layer 7, Application
src: cc 4.1

## SNMP | protocol | C4.1
is: Monitors and manages network devices, on UDP ports 161 and 162.
seen: A router sends an alert to the console when a link drops.
myth: Any version is fine on an internal network.
truth: Older versions send readable community strings. Version 3 adds encryption.
up: OSI model: Layer 7, Application
src: cc 5.6

## Syslog | protocol | C4.1
is: A logging protocol on UDP port 514 that can also run over TLS.
seen: Routers forward their events to the central monitoring platform.
myth: Syslog is always encrypted.
truth: The basic form is plain text. TLS has to be added.
up: OSI model: Layer 7, Application
src: cc 5.2

## SSH | protocol | C4.1
is: Encrypted remote command line access, on TCP port 22.
seen: An admin opens an encrypted command line on a Linux server through port 22.
near: Telnet
myth: Encryption makes it immune to guessing.
truth: Weak passwords can still be guessed, so use keys.
up: OSI model: Layer 7, Application
src: cc 4.1

## Telnet | protocol | C4.1
is: Old remote access in readable text, on TCP port 23.
seen: A capture shows an admin's password to an old switch, letter by letter.
near: SSH
myth: It is fine inside the office.
truth: Anyone on the path can read it. Replace it with SSH.
up: OSI model: Layer 7, Application
src: cc 4.1

## FTP | protocol | C4.1
is: Old file transfer in readable text, on TCP ports 20 and 21.
seen: A capture on port 21 shows a login in readable text, followed by the file being uploaded.
near: SSH
myth: SFTP is the same thing on another port.
truth: SFTP runs over SSH and is encrypted.
up: OSI model: Layer 7, Application
src: cc 4.1

## RDP | protocol | C4.1
is: Remote control of a Windows desktop, on port 3389.
seen: A log shows thousands of password guesses against a server's remote screen.
near: SSH; VPN
myth: A strong password makes it safe to expose.
truth: Keep it off the internet, behind a gateway or VPN with MFA.
up: OSI model: Layer 7, Application
src: cc 4.1

## SMTP | protocol | C4.1
is: Moves email between servers, on TCP port 25.
seen: A mail server passes a message on to another company's server.
myth: It proves who sent a message.
truth: It does not. SPF, DKIM and DMARC were added for that.
up: OSI model: Layer 7, Application
src: cc 4.1

## IMAP | protocol | C4.1
is: Reads mail that stays on the server, on TCP port 143.
seen: You read a message on your phone and it shows as read on your laptop.
myth: It deletes mail from the server after download.
truth: That is typical of POP3. The encrypted port is 993.
up: OSI model: Layer 7, Application
src: cc 4.1

## HTTPS | protocol | C4.1
is: Web traffic protected by TLS, on port 443.
seen: A login page loads over port 443 instead of 80, so others on the café Wi-Fi cannot read what is typed.
near: TLS
myth: It means the website is trustworthy.
truth: It protects the connection, not the honesty of the owner.
up: OSI model: Layer 7, Application
src: cc 4.1

## Data in use | concept | C1.1 C5.1
is: Data sitting in memory or processor registers during computation.
seen: A hardware enclave shields a record while a program works on it.
myth: Disk encryption protects data in every state.
truth: Data is readable while it is processed, which makes this state the hardest to protect.
src: cc 1.1

## Pseudonymization | control | C5.1
is: Swaps names for codes, with the key kept somewhere else.
seen: A study lists patient K-204, and only one office can look up who that is.
near: Anonymization; Data masking
myth: It takes the data out of privacy law.
truth: It can be reversed, so it is still personal data.
src: cc 5.1

## Anonymization | control | C5.1
is: Removes identity for good, so nobody can be found again.
seen: A city publishes commute times with no way back to any rider.
near: Pseudonymization; Data masking
myth: Deleting names is enough.
truth: Age, postcode and dates can still single people out.
src: cc 5.1

## Degaussing | process | C5.1
is: Erases magnetic media with a strong magnetic field.
seen: A stack of old backup tapes goes through a powerful magnet.
near: Data sanitization; Cryptographic erasure
myth: It works on every drive.
truth: It does nothing to SSDs, which do not store data magnetically.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Cryptographic erasure | process | C5.1
is: Makes encrypted data useless by destroying its key.
seen: A lost cloud volume is made unreadable in a second by deleting its key.
near: Data sanitization; Degaussing
myth: It overwrites the data.
truth: The data stays, but nobody can read it without the key.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Key exchange | process | C5.1
is: Setting up a shared secret safely, as Diffie-Hellman does in TLS.
seen: Two servers derive the same key without ever sending it.
near: Asymmetric encryption
myth: The shared key is sent across the network in plain sight.
truth: Each side works it out, so the key itself never travels.
src: cc 5.1

## Key stretching | control | C5.1
is: Repeating the hash many times so that guessing passwords becomes expensive.
seen: A password check takes a fifth of a second on purpose.
near: Hashing
myth: Key stretching makes a salt unnecessary.
truth: They work together. A salt makes each hash unique, and stretching makes each guess slow.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Certificate revocation list | concept | C5.1
is: The issuing authority's list of certificates that must no longer be trusted.
seen: A browser rejects a site whose certificate was withdrawn last week.
near: OCSP
myth: A certificate is always good until its expiry date.
truth: It can be revoked early, so clients check a list or ask through OCSP.
src: cc 5.6

## OCSP | protocol | C5.1
is: Checks whether one certificate is still valid, in real time.
seen: A browser asks the issuer about a single certificate and gets a quick answer.
near: Certificate revocation list
myth: It downloads the full list.
truth: That is a CRL. This asks about one certificate.
src: cc 5.1

## Full-disk encryption | control | C1.1
is: Protection for data at rest that covers a whole storage device.
seen: A stolen backup drive is unreadable without its key.
myth: It protects files while a user is signed in.
truth: Once the drive is unlocked, the files are open to whoever uses the device.
up: NIST CSF 2.0: Protect
src: cc 1.1

## Bollard | control | C1.4
is: A physical post that keeps vehicles away from a building.
seen: Short steel posts stop a delivery van from reaching the server room wall.
near: Fence
myth: Bollards stop people on foot.
truth: They stop vehicles. People need fences, gates and guards.
up: NIST CSF 2.0: Protect
src: cc 1.4

## Access control vestibule | control | C1.4
is: An entry space with interlocking doors, also called a mantrap.
seen: A second person is caught between the doors and must badge in alone.
near: Tailgating
myth: A vestibule is only for bad weather.
truth: It stops people from following someone else in.
up: NIST CSF 2.0: Protect
src: cc 1.4

## Fence | control | C1.4
is: A perimeter barrier that protects a facility and its staff.
seen: A chain-link line marks where visitors must stop.
near: Bollard
myth: A fence is a technical control.
truth: It is something you can touch, so it is a physical control.
up: NIST CSF 2.0: Protect
src: cc 1.4

## Motion sensor | control | C1.4
is: A device that reacts to movement, infrared heat or pressure.
seen: Pressure on a floor plate alerts the guard desk.
myth: A sensor blocks an intruder.
truth: It only detects. Someone or something must respond.
up: NIST CSF 2.0: Detect
src: cc 1.4

## Change advisory board | concept | C5.4
is: The group that reviews and approves changes.
seen: A weekly meeting rejects an update that has no rollback plan.
myth: It installs the changes.
truth: It weighs risk and approves. Engineers do the work.
src: cc 5.4

## Standard operating procedure | concept | C1.3
is: Required instructions for staff, used as a directive control.
seen: Every worker must follow the numbered shutdown steps posted on the machine, the same way each time.
near: Procedure
myth: Staff can skip steps they find unnecessary.
truth: The procedure states required behavior, so changes go through its owner.
src: cc 1.4

## Unskilled attacker | concept | C5.2
is: A person with few resources, driven by curiosity or bragging rights.
seen: A student posts screenshots of a defaced page to impress friends.
near: Hacktivist
myth: Unskilled attackers are harmless.
truth: Ready-made tools can still hurt a system that is not patched.
src: cc 5.2

## Cyber espionage | concept | C5.2
is: Spying through computer systems, usually by well-funded state groups.
seen: Quiet access to a ministry's mail lasts for a year without damage.
near: Nation-state actor; Advanced persistent threat
myth: Spies want to be noticed.
truth: They stay hidden to keep collecting. Criminals after money are the loud ones.
src: cc 5.2

## Impersonation | attack | C5.5
is: Posing as a trusted person, such as a technician or auditor, to get past checks.
seen: A visitor in a repair uniform claims to be fixing the cooling and asks for the server room key.
myth: A uniform is proof of identity.
truth: Verify through a known contact before opening a door.
src: cc 5.5

## Isolation | control | C5.3
is: Containing an incident by cutting affected systems off from the rest.
seen: The on-call lead takes one infected server off the network, so it can reach nothing and nothing can reach it.
near: Containment; Network segmentation
myth: Always switch off an infected machine at once.
truth: Power loss destroys evidence in memory. Disconnecting it usually comes first.
up: NIST CSF 2.0: Protect
src: cc 5.3

## Decommissioning | process | C5.4
is: Takes a system out of service safely.
seen: An old server is unplugged, wiped, and removed from DNS and the inventory.
near: End of life; Data sanitization
myth: Switching it off is enough.
truth: Accounts, records and data must go too.
src: cc 1.2

## ISAC | concept | C5.2
is: An industry group through which members exchange indicators of threats.
seen: A hospital receives a warning that other hospitals were just targeted.
myth: Sharing threat information gives secrets to rivals.
truth: Members share indicators, not business secrets, and all of them gain warning time.
up: NIST CSF 2.0: Identify
src: cc 5.2

## Security benchmark | concept | C5.4
is: A formal, recognized specification for configuring systems securely.
seen: A server image is built from a hardening guide that an outside body publishes for everyone.
near: Configuration baseline; CIS Controls
myth: A benchmark is a law.
truth: It is a recognized standard. A law or contract may require it.
src: cc 5.4

## File integrity monitoring | control | C1.4
is: A detective control that notices when protected files are altered.
seen: A changed login page sets off an alert within a minute.
near: Hashing
myth: It prevents files from being changed.
truth: It reports the change. Permissions are what prevent it.
up: NIST CSF 2.0: Detect
src: cc 1.4

## Conflict of interest | concept | C1.5
is: A competing loyalty that a professional must disclose promptly.
seen: An assessor tells the client that they used to work for the supplier.
myth: Hiding a conflict is fine if the work is good.
truth: The code of conduct asks for prompt disclosure, whatever the quality.
up: NIST CSF 2.0: Govern
src: cc 1.5

## XDR | tool | C5.2
is: Detects and responds across endpoints, email, identity and cloud together.
seen: One product watches laptops, email and cloud accounts, joins three odd events into one case and blocks the account.
near: SIEM
myth: It is another word for antivirus.
truth: It extends endpoint detection to other sources.
up: NIST CSF 2.0: Detect
src: cc 5.2

## STIX | protocol | C5.2
is: A common format for describing threat information.
seen: Two companies' tools read the same description of a campaign.
near: TAXII
myth: It moves the data.
truth: That is TAXII. This is the language.
src: cc 5.2

## TAXII | protocol | C5.2
is: The transport used to share threat information written in STIX.
seen: A platform pulls the latest threat records from a partner on a schedule.
near: STIX
myth: TAXII is the format of the threat data.
truth: STIX is the format. TAXII moves it.
src: cc 5.2

## Strategic intelligence | concept | C5.2
is: Big-picture threat information for leaders.
seen: A briefing explains why attacks on local hospitals are rising.
near: Tactical intelligence
myth: It is a list of bad addresses.
truth: That is tactical. This one supports long-term decisions.
src: cc 5.2

## Tactical intelligence | concept | C5.2
is: The technical tier of intelligence, such as file hashes, addresses and domains.
seen: Fresh domains are added to the block list this morning.
near: Strategic intelligence
myth: Executives use tactical intelligence to set budgets.
truth: They use the strategic tier. Tactical details feed tools.
src: cc 5.2

## Model poisoning | attack | C1.1
is: Tampering with training data or pipelines so that an AI system learns the wrong thing.
seen: A fraud model stops flagging one supplier after its training set is altered.
near: Model drift
myth: Poisoning happens when someone types a clever prompt.
truth: That is prompt injection. Poisoning changes what the model learned.
src: cc 1.6

## Deepfake | attack | C2.3
is: An AI-made imitation of a real person's voice or image, used as a lure.
seen: A video call shows the director's face, but the request breaks procedure.
near: Vishing; Impersonation
myth: Seeing a face on video proves who it is.
truth: Faces and voices can be faked. Confirm through a second channel.
src: cc 2.5
