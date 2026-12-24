## Provisioning | process | C3.1 S4.6
is: Creating an account and giving it the access a role needs.
seen: On day one, a new cashier gets a sign-in and the till application only.
myth: Copying a colleague's access is the safest way to set up a newcomer.
truth: That copies any extra rights too. Access should come from the role.
up: NIST CSF 2.0: Protect
src: cc 3.1; secplus 4.6

## Deprovisioning | process | C3.1 S4.6
is: Removing access when someone leaves or changes role.
seen: An hour after a resignation takes effect, the person's sign-in stops working.
myth: Accounts of people who left can wait for the yearly review.
truth: Unused accounts are easy targets. They should be disabled promptly.
up: NIST CSF 2.0: Protect
src: cc 3.1

## Access review | process | C3.1 S5.5
is: Regularly checking that people still need the access they have.
seen: Each quarter, managers confirm or remove every permission on their team.
myth: Access that was right when it was granted stays right.
truth: Roles change, and leftover rights build up unless someone checks.
up: NIST CSF 2.0: Protect
src: secplus 5.5

## Privilege creep | concept | C3.1
is: Rights piling up as someone changes roles and nothing is taken away.
seen: After three job moves, an employee can still approve payments from the first one.
myth: Privilege creep is caused by attackers.
truth: It is usually ordinary job changes with no clean-up.
src: cc 3.1

## Role-based access control | control | C3.1 C3.2 S4.6
is: Permissions belong to a job role, and people get them by holding that role.
seen: Everyone in Nursing can open charts, and moving to Billing swaps the rights.
near: Attribute-based access control; Discretionary access control; Mandatory access control
myth: In RBAC, each user is given permissions one by one.
truth: Permissions are attached to roles. Users are placed in roles.
up: NIST CSF 2.0: Protect
src: cc 3.2; secplus 1.2; pentest 1.5

## Least privilege | concept | C3.2 S2.5 Y2.4
is: Giving only the access needed for the job, and no more.
seen: An intern who writes one report can read one folder.
myth: Trusted senior staff should have full access to save time.
truth: Any account can be stolen. Its rights decide how bad that is.
up: NIST CSF 2.0: Protect
src: cc 3.2; secplus 2.5; cysa 2.4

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
src: cc 3.2; secplus 1.2

## Discretionary access control | control | C3.2
is: The owner of a resource decides who may use it.
seen: An employee shares a document they wrote with two colleagues.
near: Role-based access control; Mandatory access control; Attribute-based access control
myth: Discretionary access is the strictest model.
truth: It is flexible, but control rests on each owner's judgment.
up: NIST CSF 2.0: Protect
src: cc 3.2; secplus 1.2

## Attribute-based access control | control | C3.2 S4.6
is: Access depends on properties such as department, device, place and time.
seen: Finance staff may open the ledger only from a managed laptop during work hours.
near: Role-based access control; Mandatory access control; Discretionary access control
myth: Attribute-based access is another name for role-based access.
truth: A role can be one attribute, but ABAC weighs several, including context.
up: NIST CSF 2.0: Protect
src: cc 3.2; secplus 1.2

## Multifactor authentication | control | C3.2 S4.6 Y1.1 S2.5
is: Requiring proof from two or more different categories: know, have or are.
seen: A password alone is refused until a hardware key is touched.
myth: A password and a security question make two factors.
truth: Both are something you know. Two factors must come from different categories.
up: NIST CSF 2.0: Protect
src: secplus 4.6; cysa 1.1; pentest 1.5

## Single sign-on | control | S4.6 Y1.1
is: One sign-in that opens several applications.
seen: After signing in once in the morning, a user opens mail, chat and payroll.
near: Federation
myth: Single sign-on means using the same password on every site.
truth: That is password reuse. With SSO, one trusted service signs you in to the others.
up: NIST CSF 2.0: Protect
src: secplus 4.6; cysa 1.1

## Federation | concept | S4.6 Y1.1
is: Trusting identities that another organization manages.
seen: Visiting researchers use their own university's account on your portal.
near: Single sign-on
myth: Federation copies partner passwords into your directory.
truth: The partner verifies its own users and sends a signed statement. No password is shared.
up: NIST CSF 2.0: Protect
src: secplus 4.6; cysa 1.1

## Privileged access management | control | S4.6 Y1.1
is: Tight control over powerful accounts, such as vaulting and time limits.
seen: An engineer checks out an admin password for 30 minutes while the session is recorded.
myth: Administrators should use their admin account for email too.
truth: Everyday work belongs in a normal account, so one bad link does not expose admin rights.
up: NIST CSF 2.0: Protect
src: secplus 4.6; cysa 1.1

## OSI model | framework | C4.1
is: Seven layers that describe how data moves across a network.
seen: A technician starts at the cable and works up to the application to find a fault.
myth: Routers work mainly at layer 2.
truth: Routers forward by IP address at layer 3. Switches work mainly at layer 2.
src: cc 4.1

## TCP | protocol | C4.1 P2.4
is: A transport protocol that sets up a connection and confirms delivery.
seen: Two computers exchange SYN, SYN-ACK and ACK before sending a page.
near: UDP
myth: TCP is always faster because it is reliable.
truth: Confirming delivery adds overhead. UDP trades that for speed.
up: OSI model: Layer 4, Transport
src: cc 4.1

## UDP | protocol | C4.1 P2.4
is: A transport protocol that sends without a handshake or delivery check.
seen: In a live call, a lost packet is skipped instead of sent again.
near: TCP
myth: No reply from a UDP port proves it is closed.
truth: Silence can mean open or filtered. A closed port often answers with an ICMP unreachable message.
up: OSI model: Layer 4, Transport
src: cc 4.1

## VPN | control | C4.1 S3.2 Y1.1
is: An encrypted tunnel across a network you do not trust.
seen: An employee in a cafe reaches the office network through a protected link.
myth: A VPN makes a user safe from malware and phishing.
truth: It protects traffic on the way. It does not judge what the user opens.
src: cc 4.1; secplus 3.2; cysa 1.1

## Firewall | control | C4.1 S3.2 S4.5
is: A device or program that allows or blocks traffic by rule.
seen: Web traffic gets through to a server, and everything else is dropped at the edge.
near: Intrusion prevention system; Web application firewall
myth: Firewall rules can be in any order.
truth: Most firewalls use the first rule that matches, so order changes the result.
up: NIST CSF 2.0: Protect
src: cc 4.1; secplus 3.2

## WPA3 | protocol | C4.1 S4.1
is: The current Wi-Fi security standard, which resists offline password guessing.
seen: An office replaces its wireless settings so captured handshakes cannot be cracked at home.
myth: Hiding the network name secures Wi-Fi.
truth: Hidden names are easy to discover. Strong encryption is what protects it.
src: cc 4.1; secplus 4.1

## Industrial control system | concept | C4.1 S3.1
is: Computers that run physical processes, such as power, water or factories.
seen: A scan that would be harmless in an office could stop a water pump.
myth: Industrial systems should be patched the day a fix comes out.
truth: Safety and uptime come first. Changes are tested and scheduled, and isolation covers the gap.
src: cc 4.1; secplus 3.1

## Network segmentation | control | C4.2 S2.5 S3.2 Y1.1
is: Dividing a network so trouble in one part cannot easily spread.
seen: Card terminals sit on their own network, away from guest Wi-Fi.
near: VLAN
myth: Segmentation is only for performance.
truth: It also limits how far an intruder can move.
up: NIST CSF 2.0: Protect
src: cysa 1.1; pentest 1.5

## VLAN | control | C4.2
is: A logical network created on a switch, separate from others on the same hardware.
seen: Phones and laptops share one switch but cannot talk directly to each other.
near: Network segmentation
myth: Devices on different VLANs can talk freely because they share a switch.
truth: Traffic between VLANs must pass a router or firewall, where it can be filtered.
up: OSI model: Layer 2, Data link
src: cc 4.2

## DMZ | control | C4.2 S3.2 Y1.1
is: A buffer network for public servers, kept apart from the internal one.
seen: The public website is reachable from outside, but it cannot open the staff database.
myth: Servers in a DMZ are trusted like internal ones.
truth: They face the internet, so the internal network should treat them with suspicion.
src: cc 4.2; secplus 3.2; cysa 1.1

## Shared responsibility model | concept | C4.3 S3.1 P4.6 Y1.1
is: The split of security duties between a cloud provider and its customer.
seen: The provider guards the building, but a customer left its storage open to everyone.
myth: Moving to the cloud makes security the provider's job.
truth: The customer always keeps some duties, such as its data and who can access it.
src: cc 4.3; secplus 3.1; cysa 1.1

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

## Hybrid cloud | concept | C4.3 S3.1
is: Combining private and public clouds that work together.
seen: Patient records stay on private servers while public servers handle busy days.
myth: Hybrid cloud means using two public providers.
truth: That is multicloud. Hybrid joins private and public environments.
src: cc 4.3; secplus 3.1

## Container | tool | S3.1 P4.6 Y1.1
is: A packaged application that shares the host's operating system kernel.
seen: A developer ships an app with its libraries, and it starts in a second on any host.
myth: A container isolates as strongly as a virtual machine.
truth: Containers share the host's kernel, so a kernel flaw can affect them all.
src: secplus 3.1; cysa 1.1

## Internet of Things | concept | S3.1 C4.1 P4.9
is: Everyday devices with network connections, often with weak or fixed settings.
seen: A thermostat ships with the password "admin" and never gets updates.
near: Industrial control system
myth: Small smart devices are not worth attacking.
truth: They can be a foothold into the network or part of a botnet.
src: cc 4.1; secplus 3.1

## SASE | concept | S3.2 Y1.1
is: Networking and security delivered together from the cloud, close to each user.
seen: Remote staff connect to a nearby cloud service that filters and routes all their traffic.
near: VPN
myth: SASE is a stronger kind of office firewall box.
truth: It is a cloud-delivered service that combines wide-area networking with security checks.
src: secplus 3.2; cysa 1.1

## Jump server | control | S3.2 S4.6 Y1.1
is: A hardened host that administrators must pass through to reach sensitive systems.
seen: Nobody can reach the database servers without first signing in to one watched machine.
myth: A jump server is a spare used when the main one fails.
truth: That is a standby. A jump server is a controlled gateway for administration.
src: secplus 3.2; cysa 1.1

## Web application firewall | control | S3.2 P1.5 S4.5 Y1.1
is: A filter for web requests that blocks attacks such as SQL injection.
seen: A form entry containing database commands is stopped before the site sees it.
near: Firewall; Intrusion prevention system
myth: With a WAF in place, developers need not fix injection flaws.
truth: It is an extra layer that can be bypassed. The code still needs the fix.
up: NIST CSF 2.0: Protect
src: secplus 3.2; pentest 1.5; cysa 1.1
