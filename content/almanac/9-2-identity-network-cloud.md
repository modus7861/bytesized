## SCIM | protocol | C3.1
is: A standard for creating, updating and removing accounts across apps automatically.
seen: HR marks a leaver, and their accounts disappear from ten cloud apps.
near: SAML; Provisioning; Deprovisioning
myth: It signs people in.
truth: It manages accounts. Signing in is the job of SAML or OpenID Connect.
src: cc 3.1

## SAML | protocol | C3.1 S4.6 Y1.1
is: An XML standard that passes sign-in results from an identity provider to an app.
seen: A partner portal accepts a signed statement from your company's login page.
near: OpenID Connect; OAuth; Federation; Single sign-on
myth: It sends your password to the app.
truth: The app gets a signed statement and never sees the password.
src: cc 3.1; secplus 4.6; cysa 1.1

## OAuth | protocol | C3.1 S4.6 Y1.1
is: Lets an app act on your behalf with limited access, without your password.
seen: You allow a calendar tool to read your events, and nothing else.
near: OpenID Connect; SAML
myth: It proves who you are.
truth: It grants access. OpenID Connect adds proof of identity on top.
src: cc 3.1; secplus 4.6; cysa 1.1

## OpenID Connect | protocol | C3.1 S4.6 Y1.1
is: Adds proof of identity on top of OAuth.
seen: A site lets you sign in with an existing account and gets your verified email.
near: OAuth; SAML; Single sign-on
myth: It replaces OAuth.
truth: It is a layer that runs on top of it.
src: cc 3.1; cysa 1.1

## Kerberos | protocol | C3.1 Y1.1 P4.3
is: Uses time-limited tickets to sign people in across a network.
seen: After one morning login, a worker opens file shares without typing a password again.
near: Single sign-on; Pass-the-ticket
myth: It sends the password to each server.
truth: Servers accept tickets, which is why stolen tickets matter.
src: cc 3.1; cysa 1.1

## LDAP | protocol | C3.1 S4.6 C4.1 Y1.1
is: The protocol for looking up users and groups in a directory, on port 389.
seen: A printer queries the directory for a list of staff email addresses.
myth: It is encrypted by default.
truth: Plain traffic is readable. LDAPS on port 636 adds TLS.
up: OSI model: Layer 7, Application
src: cc 3.1; secplus 4.6; cysa 1.1

## Passkey | control | C2.3 C3.1 S4.6 Y1.1
is: A sign-in key kept on your device that works only on the real site.
seen: A fake login page asks for the credential, and the phone offers nothing.
near: Passphrase; Multifactor authentication
myth: It is a longer password.
truth: There is no secret to type, so there is nothing to phish.
up: NIST CSF 2.0: Protect
src: cc 2.3; secplus 4.6; cysa 1.1

## Just-in-time access | control | C3.2 S4.6 Y1.1
is: Gives high-level rights only when needed and removes them afterward.
seen: An engineer gets admin rights for two hours after a manager approves.
near: Privileged access management; Ephemeral credential; Least privilege
myth: It is only a faster way to become an admin.
truth: The point is that nobody keeps standing admin rights.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Need to know | concept | C3.2 Y4.2
is: Limits records to people whose current work requires them.
seen: Two agents hold the same clearance, but only one can open the case file.
near: Least privilege; Mandatory access control
myth: A high enough rank opens everything.
truth: Clearance is not enough. The task must require it.
src: cc 3.2; cysa 4.2

## Implicit deny | concept | C3.2 S4.5 C4.1
is: Blocks anything that no rule allows.
seen: A new app fails until someone adds a firewall rule for it.
near: Application allow list
myth: It needs a rule for each bad thing.
truth: It is the reverse: list the good, and the rest is blocked.
src: cc 3.2

## Rule-based access control | control | C3.2 S1.2 S4.6
is: Allows or blocks by fixed rules, such as time, port or address.
seen: A router drops all traffic from outside the branch network range.
near: Role-based access control; Attribute-based access control
myth: It is the same as role-based access control.
truth: Roles follow a person's job. Rules apply to everyone who matches.
up: NIST CSF 2.0: Protect
src: cc 3.2; secplus 1.2

## Identity proofing | process | S4.6 C3.1
is: Confirming someone's real identity, usually with documents, before an account is created.
seen: A new remote worker shows a government ID on a video call before their login is made.
near: Authentication
myth: It happens at every login.
truth: It happens once, before the account exists. Logging in is authentication.
up: NIST CSF 2.0: Protect
src: cc 3.1; secplus 4.6

## Password vaulting | control | S4.6 Y1.1 C3.1
is: Keeps privileged passwords in a protected store that hands them out and changes them.
seen: An admin checks out the root password, and it changes an hour later.
near: Privileged access management; Secrets management
myth: It is a browser's saved password list.
truth: It adds approval, rotation and a record of who used what.
up: NIST CSF 2.0: Protect
src: secplus 4.6; cysa 1.1

## Ephemeral credential | concept | S4.6
is: A credential that expires on its own soon after it is issued.
seen: A build job gets a key that stops working after 15 minutes.
near: Just-in-time access
myth: It is a weak password.
truth: Its strength is its short life. A stolen one is soon useless.
src: secplus 4.6

## Service account | concept | Y1.1 C3.1 S4.6
is: An identity used by software instead of a person.
seen: A backup tool signs in every night with an account nobody has reviewed in years.
myth: It is safe because no human uses it.
truth: These accounts often hold too many rights and are rarely checked.
src: cc 3.1; cysa 1.1

## Conditional access | control | Y1.1 S4.6
is: Decides each sign-in by context, such as device health, place and risk.
seen: A login from an unmanaged tablet abroad is asked for more proof.
near: Attribute-based access control; Multifactor authentication
myth: It runs once, when the account is made.
truth: It checks every sign-in, and conditions can change the answer.
up: NIST CSF 2.0: Protect
src: cysa 1.1

## Biometrics | concept | C1.1 S4.6
is: Proof of identity from a body trait or behavior.
seen: A door opens after it reads the pattern of an iris.
near: Authentication factor
myth: It can be reset like a password.
truth: A fingerprint cannot be changed, so stored templates need strong protection.
src: cc 1.1; secplus 4.6

## IPv6 | protocol | C4.1
is: The newer internet address format, with 128-bit addresses.
seen: A server's address looks like 2001:db8::25.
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

## IPsec | protocol | C4.1 S3.2 S1.4
is: Protects IP traffic between two points, often to join two sites.
seen: Two branch routers build an encrypted link over the public internet.
near: VPN; TLS
myth: It always hides the original addresses.
truth: Tunnel mode hides them. Transport mode protects only the contents.
up: OSI model: Layer 3, Network
src: cc 4.1; secplus 1.4

## TLS | protocol | C4.1 S3.2 S1.4 C1.1
is: Encrypts traffic between an app and a server, as in HTTPS.
seen: The browser shows a secure connection to the bank on port 443.
near: IPsec; Data in transit; HTTPS
myth: The padlock means the site is honest.
truth: It means the link is private. A scam site can have a certificate too.
src: cc 4.1; secplus 1.4

## Next-generation firewall | control | C4.1 S3.2 Y1.1
is: A firewall that also recognizes apps and blocks known attacks.
seen: A rule allows video meetings but blocks file sharing on the same port.
near: Firewall; Web application firewall; Intrusion prevention system; Unified threat management
myth: It only filters by port number.
truth: It looks inside the traffic. Filtering by port alone is the older kind.
up: NIST CSF 2.0: Protect
src: cc 4.1; secplus 3.2; cysa 1.1

## Unified threat management | control | S3.2
is: One box that combines a firewall, filtering and malware checks.
seen: A small branch replaces four appliances with one.
near: Next-generation firewall; Firewall
myth: One box is always safer.
truth: It is simpler to run, but its failure removes every protection at once.
src: secplus 3.2

## Proxy server | control | S3.2 Y1.1 C4.1
is: Makes web requests on behalf of users so they can be filtered and logged.
seen: Staff browsing leaves the office through one server that blocks gambling sites.
near: Reverse proxy; Web filter
myth: It protects your public website.
truth: That is a reverse proxy, which sits in front of servers.
up: OSI model: Layer 7, Application
src: secplus 3.2

## Reverse proxy | control | S3.2 Y1.1
is: Sits in front of servers, takes requests from outside and passes them on.
seen: Visitors reach one address, and the real web servers stay hidden.
near: Proxy server; Load balancer; Web application firewall
myth: It filters what employees browse.
truth: That is a forward proxy. This one faces the visitors.
up: OSI model: Layer 7, Application
src: secplus 3.2; cysa 1.1

## Load balancer | control | S3.2 S3.4
is: Spreads work across several servers.
seen: One of three web servers dies and shoppers notice nothing.
near: Reverse proxy; High availability
myth: It is only about speed.
truth: It also keeps a service up when one server fails.
src: secplus 3.2

## 802.1X | protocol | C4.1 S3.2 S4.1
is: Makes a device prove itself before a network port or Wi-Fi lets it on.
seen: A visitor plugs into a wall socket and gets no network.
near: Network access control; RADIUS
myth: It encrypts all the traffic.
truth: It controls entry. Encryption is a separate step.
up: OSI model: Layer 2, Data link
src: cc 4.1; secplus 3.2

## RADIUS | protocol | C4.1 S4.1
is: A central server that checks logins for network access and records them.
seen: Wi-Fi access points pass each user's login to one server.
near: 802.1X
myth: It is a type of Wi-Fi encryption.
truth: It handles authentication, authorization and accounting.
src: cc 4.1; secplus 4.1

## Network access control | control | S4.5 Y1.1
is: Checks a device's identity and health before letting it on the network.
seen: A laptop with missing patches lands in a quarantine network.
near: 802.1X; Conditional access
myth: It only checks the password.
truth: It also looks at the state of the device.
up: NIST CSF 2.0: Protect
src: secplus 4.5; cysa 1.1

## Microsegmentation | control | C4.2 S3.2 S1.2
is: Puts a boundary around each workload, even inside the same network.
seen: A hacked web server cannot reach the database next to it.
near: Network segmentation; VLAN; Zero trust
myth: It is another word for VLANs.
truth: VLANs split a network into groups. This filters between single workloads.
up: NIST CSF 2.0: Protect
src: cc 4.2

## Policy engine | concept | S1.2 C4.2
is: The zero trust part that decides whether to allow a request.
seen: It weighs identity, device health and risk, then answers yes or no.
near: Policy enforcement point; Policy administrator
myth: It blocks the traffic itself.
truth: It only decides. The enforcement point does the blocking.
src: cc 4.2; secplus 1.2

## Policy administrator | concept | S1.2 C4.2
is: The zero trust part that carries a decision to the gate and opens or closes the session.
seen: After a yes, it sets up the connection between the user and the app.
near: Policy engine; Policy enforcement point
myth: It is a person who writes policies.
truth: It is a component that passes the decision on.
src: cc 4.2; secplus 1.2

## Policy enforcement point | concept | S1.2 C4.2
is: The zero trust gate that lets a request through or stops it.
seen: A gateway in front of the payroll app drops an unapproved session.
near: Policy engine; Policy administrator
myth: It makes the decision.
truth: It carries out a decision made by the policy engine.
src: cc 4.2; secplus 1.2

## Elasticity | concept | C4.3 S3.1
is: The ability to grow or shrink cloud resources quickly with demand.
seen: A ticket site adds servers for one hour of sales and drops them after.
near: Measured service
myth: It means the cloud never fails.
truth: It is about matching demand, not about uptime.
src: cc 4.3; secplus 3.1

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

## Private cloud | concept | C4.3 S3.1
is: Cloud infrastructure used by one organization only.
seen: A ministry runs its own cloud that no other body can use.
near: Public cloud; Hybrid cloud
myth: It must sit in the company's building.
truth: A provider can host it. What matters is that only one organization uses it.
src: cc 4.3

## Public cloud | concept | C4.3 S3.1
is: Cloud services that a provider offers to anyone.
seen: A startup rents servers with a credit card in five minutes.
near: Private cloud; Community cloud
myth: Everything in it is visible to the public.
truth: The service is open to all customers. Your data is only as open as you set it.
src: cc 4.3

## Community cloud | concept | C4.3 S3.1
is: A cloud shared by organizations with the same needs.
seen: Several hospitals share one platform built for health rules.
near: Public cloud; Private cloud
myth: It is free and run by volunteers.
truth: It is a private arrangement among members with common requirements.
src: cc 4.3

## Multi-cloud | concept | S3.1 S3.4 Y1.1 C4.3
is: Using more than one cloud provider side by side.
seen: An app keeps running on a second provider while the first has an outage.
near: Hybrid cloud
myth: It is the same as hybrid cloud.
truth: Hybrid joins different types, such as private and public. This is several providers.
src: cc 4.3; secplus 3.4; cysa 1.1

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

## Infrastructure as code | concept | S3.1 Y1.1
is: Builds systems from versioned definition files.
seen: A deleted environment is rebuilt in minutes from a file.
near: Software-defined networking; Version control
myth: A mistake affects only one server.
truth: One bad file can repeat a mistake everywhere, so files get reviewed and scanned.
src: secplus 3.1; cysa 1.1

## Serverless | concept | S3.1 Y1.1
is: Runs your code without you managing any server.
seen: A function resizes each uploaded photo, and nobody patches an operating system.
near: PaaS; Microservices
myth: There are no servers at all.
truth: The provider runs them. You still own the code, its rights and its data.
src: secplus 3.1; cysa 1.1

## Microservices | concept | S3.1
is: An app built from small separate services.
seen: The shop's search breaks while its checkout keeps working.
near: Container; Serverless
myth: Smaller parts mean less to secure.
truth: Each service adds connections and logins that need protecting.
src: secplus 3.1

## Hypervisor | concept | S3.1 S2.3 C4.3
is: The layer that runs virtual machines and keeps them apart.
seen: One physical server hosts twelve separate systems.
near: Virtual machine escape; Container
myth: Virtual machines can never affect each other.
truth: A flaw in this layer can let an attacker escape to the host.
src: cc 4.3; secplus 3.1

## Virtual machine escape | attack | S2.3 S3.1
is: Breaking out of a virtual machine to reach the host.
seen: Code inside a guest system starts reading files from the machine that hosts it.
near: Container escape; Hypervisor
myth: It is how virtual machines share files.
truth: It is a serious flaw, because it can reach every other guest.
up: MITRE ATT&CK: Privilege Escalation
src: secplus 2.3

## Air gap | control | S3.1 C4.2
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

## CASB | control | Y1.1 S3.2
is: Sits between users and cloud apps to see and control what happens.
seen: A tool blocks an upload of client files to a personal cloud drive.
near: Data loss prevention; SASE
myth: It is a cloud provider's own firewall.
truth: It is a checkpoint the customer runs across many cloud apps.
src: secplus 3.2; cysa 1.1

## DHCP | protocol | C4.1
is: Hands out IP addresses to devices, on UDP ports 67 and 68.
seen: A phone joins the Wi-Fi and gets an address by itself.
myth: It checks who the device belongs to.
truth: It trusts anyone who asks, so a rogue server can hand out bad settings.
up: OSI model: Layer 7, Application

## DNS | protocol | C4.1 Y1.1 P2.1
is: Turns names into addresses, on port 53.
seen: Websites stop opening by name but still open by number.
myth: It only uses UDP.
truth: TCP 53 carries large replies and zone transfers.
up: OSI model: Layer 7, Application
src: cc 4.1; secplus 4.5; cysa 1.1; rc 2.1

## NTP | protocol | C4.1
is: Keeps clocks in sync, on UDP port 123.
seen: Two servers' logs disagree by four minutes until their clocks are fixed.
near: Time synchronization
myth: Clocks have nothing to do with security.
truth: Logs, tickets and evidence all depend on matching time.
up: OSI model: Layer 7, Application
src: cc 4.1

## SNMP | protocol | C4.1 S4.4 P2.2
is: Monitors and manages network devices, on UDP ports 161 and 162.
seen: A router sends an alert to the console when a link drops.
myth: Any version is fine on an internal network.
truth: Older versions send readable community strings. Version 3 adds encryption.
up: OSI model: Layer 7, Application
src: secplus 4.4

## Syslog | protocol | C4.1 Y1.1 S4.9
is: The common way for devices to send log messages to a collector, on UDP port 514.
seen: A firewall and a printer both send their messages to one server.
near: Log aggregation
myth: Messages always arrive and stay private.
truth: Plain UDP can be lost or read. TLS on TCP 6514 protects them.
up: OSI model: Layer 7, Application
src: cysa 1.1

## SSH | protocol | C4.1 S4.5 P2.2
is: Encrypted remote command line access, on TCP port 22.
seen: An admin manages a Linux server from home without exposing the password.
near: Telnet
myth: Encryption makes it immune to guessing.
truth: Weak passwords can still be guessed, so use keys.
up: OSI model: Layer 7, Application
src: cc 4.1; secplus 4.5; rc 5.2

## Telnet | protocol | C4.1 S4.5 P2.2
is: Old remote access in readable text, on TCP port 23.
seen: A capture shows an admin's password to an old switch, letter by letter.
near: SSH
myth: It is fine inside the office.
truth: Anyone on the path can read it. Replace it with SSH.
up: OSI model: Layer 7, Application
src: cc 4.1; secplus 4.5

## FTP | protocol | C4.1 S4.5 P2.2
is: Old file transfer in readable text, on TCP ports 20 and 21.
seen: A capture shows both the login and the uploaded file.
near: SSH
myth: SFTP is the same thing on another port.
truth: SFTP runs over SSH and is encrypted.
up: OSI model: Layer 7, Application
src: cc 4.1

## RDP | protocol | C4.1 P2.2 P5.2
is: Remote control of a Windows desktop, on port 3389.
seen: A log shows thousands of password guesses against a server's remote screen.
near: SSH; VPN
myth: A strong password makes it safe to expose.
truth: Keep it off the internet, behind a gateway or VPN with MFA.
up: OSI model: Layer 7, Application
src: cc 4.1; rc 5.2

## SMTP | protocol | C4.1 S4.5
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

## HTTPS | protocol | C4.1 S4.5
is: Web traffic protected by TLS, on port 443.
seen: A login form's contents are unreadable to others on the café Wi-Fi.
near: TLS
myth: It means the website is trustworthy.
truth: It protects the connection, not the honesty of the owner.
up: OSI model: Layer 7, Application
src: cc 4.1; secplus 4.5
