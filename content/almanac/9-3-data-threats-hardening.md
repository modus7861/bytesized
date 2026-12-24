## Data in use | concept | C1.1 C5.1 S3.3
is: Data being processed in memory.
seen: A decrypted card number sits in memory while a payment is approved.
near: Data at rest; Data in transit
myth: Disk encryption covers it.
truth: It is decrypted while it is being worked on, which makes it the hardest state to protect.
src: cc 1.1; secplus 3.3

## Pseudonymization | control | C5.1
is: Swaps names for codes, with the key kept somewhere else.
seen: A study lists patient K-204, and only one office can look up who that is.
near: Anonymization; Tokenization; Data masking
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

## Degaussing | process | C5.1 S4.2
is: Erases magnetic media with a strong magnetic field.
seen: A stack of old backup tapes goes through a powerful magnet.
near: Data sanitization; Cryptographic erasure
myth: It works on every drive.
truth: It does nothing to SSDs, which do not store data magnetically.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Cryptographic erasure | process | C5.1 S4.2
is: Makes encrypted data useless by destroying its key.
seen: A lost cloud volume is made unreadable in a second by deleting its key.
near: Data sanitization; Degaussing
myth: It overwrites the data.
truth: The data stays, but nobody can read it without the key.
up: NIST CSF 2.0: Protect
src: cc 5.1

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
seen: A rival copies a company's app artwork.
near: Trade secret
myth: It only means patents.
truth: It also covers copyright, trademarks and trade secrets.
src: secplus 3.3

## Key exchange | process | S1.4 C5.1
is: Lets two sides agree on a secret key over an open channel.
seen: A browser and a server that have never met settle on a session key.
near: Asymmetric encryption
myth: The key itself is sent across.
truth: With Diffie-Hellman, each side works it out. The key never crosses the wire.
src: cc 5.1; secplus 1.4

## Key escrow | process | S1.4
is: Keeps a copy of a key with a trusted party for authorized recovery.
seen: An employee leaves, and the company recovers their encrypted files.
myth: It is a backup of the data.
truth: It holds the key only, and the holder becomes a target.
src: secplus 1.4

## Trusted Platform Module | tool | S1.4
is: A chip in a computer that stores keys and checks startup.
seen: A stolen drive will not unlock in another laptop.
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

## Secure enclave | tool | S1.4 C5.1
is: A protected area inside a chip that handles secrets apart from the main system.
seen: A phone checks a fingerprint without giving it to any app.
near: Trusted Platform Module
myth: It is a hidden folder.
truth: It is separate hardware, so even the main system cannot read it.
src: secplus 1.4

## Key stretching | control | S1.4 C5.1
is: Makes password hashing slow on purpose.
seen: A thief with a stolen database can test only a few guesses per second.
near: Salting; Hashing
myth: It makes the password longer.
truth: It makes each guess expensive. bcrypt, PBKDF2 and Argon2 do this.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 1.4

## Certificate revocation list | concept | S1.4 C5.1
is: A published list of certificates cancelled before they expire.
seen: A leaked server key leads its issuer to add the serial number to a public file.
near: OCSP
myth: It lists expired certificates.
truth: Expired ones fail on their own. This is for those cancelled early.
src: secplus 1.4

## OCSP | protocol | S1.4 C5.1
is: Checks whether one certificate is still valid, in real time.
seen: A browser asks the issuer about a single certificate and gets a quick answer.
near: Certificate revocation list
myth: It downloads the full list.
truth: That is a CRL. This asks about one certificate.
src: cc 5.1; secplus 1.4

## Certificate signing request | process | S1.4
is: The file sent to an authority to get a certificate. It holds your public key and identity.
seen: An admin creates a key pair and submits one half with the company name.
near: Certificate authority
myth: It includes your private key.
truth: The private key never leaves you.
src: secplus 1.4

## Self-signed certificate | concept | S1.4 Y2.2
is: A certificate signed by its own owner instead of a trusted authority.
seen: A test server makes the browser warn that the issuer is unknown.
near: Root of trust; Certificate authority
myth: It does not encrypt.
truth: It encrypts, but nobody vouches for who is on the other end.
src: secplus 1.4; cysa 2.2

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

## Full-disk encryption | control | S1.4 S2.5 C1.1
is: Encrypts everything on a drive.
seen: A laptop left in a taxi shows nothing without its unlock key.
near: Data at rest
myth: It protects files you email.
truth: It protects the device when it is off or locked, not files that leave it.
up: NIST CSF 2.0: Protect
src: cc 1.1

## Downgrade attack | attack | S2.4 S1.4 P4.7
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

## Bollard | control | S1.2 C1.4
is: A short, strong post that stops vehicles.
seen: Steel posts stand between the street and a glass lobby.
near: Fence
myth: It keeps people on foot out.
truth: People walk past. It is there for cars and trucks.
up: NIST CSF 2.0: Protect
src: cc 1.4; secplus 1.2

## Access control vestibule | control | S1.2 C1.4 P1.5 P3.3
is: A small room with two doors that lets one person through at a time.
seen: The inner door stays shut until the outer door closes.
near: Tailgating
myth: It is a waiting room.
truth: It stops tailgating by separating each entry.
up: NIST CSF 2.0: Protect
src: cc 1.4; secplus 1.2; pentest 1.5

## Fence | control | S1.2 C1.4
is: A barrier that marks and slows entry to a site.
seen: Someone needs several minutes to climb into the yard, in view of a camera.
near: Bollard
myth: It keeps out anyone determined.
truth: It delays and deters. Cameras and guards do the rest.
up: NIST CSF 2.0: Protect
src: cc 1.4

## Motion sensor | control | S1.2 C1.4
is: Detects movement or a change in heat, sound or pressure.
seen: A light and an alarm go on when someone crosses the yard at night.
myth: It stops an intruder.
truth: It detects. Someone still has to respond.
up: NIST CSF 2.0: Detect
src: cc 1.4; secplus 1.2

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

## Change advisory board | concept | C5.4 S1.3
is: The group that reviews and approves changes.
seen: A weekly meeting rejects an update that has no rollback plan.
myth: It installs the changes.
truth: It weighs risk and approves. Engineers do the work.
src: cc 5.4

## Dependency | concept | S1.3
is: Something another system needs in order to work.
seen: Updating the login service breaks three apps that rely on it.
near: Impact analysis
myth: Only code libraries count.
truth: Services, networks and suppliers count too.
src: secplus 1.3

## Standard operating procedure | concept | S1.3 C1.3
is: Written steps for doing a routine task the same way every time.
seen: Every shift follows the same nine steps to restart the billing server.
near: Procedure
myth: It is only for beginners.
truth: It keeps experts consistent too, above all under pressure.
src: secplus 1.3

## Legacy application | concept | S1.3 S2.3 C5.4 Y2.3
is: Old software still in use that is hard to update.
seen: A payroll program runs only on an operating system from 2009.
near: End of life
myth: Old and working means safe.
truth: If fixes no longer come, isolate it and plan to replace it.
src: secplus 1.3; cysa 2.3

## Unskilled attacker | concept | S2.1 C5.2 Y1.4
is: Someone who attacks with ready-made tools and little know-how.
seen: A teenager runs a downloaded script against random websites.
near: Hacktivist
myth: They are harmless.
truth: Public tools work well against unpatched systems.
src: secplus 2.1; cysa 1.4

## Cyber espionage | concept | S2.1 C5.2
is: Secretly stealing information for a government or a competitor.
seen: Intruders copy research files quietly for eleven months.
near: Nation-state actor; Advanced persistent threat; Exfiltration
myth: Victims always notice.
truth: Staying unseen is the goal, so there may be no damage to see.
src: cc 5.2; secplus 2.1

## Disinformation | attack | S2.2
is: False information spread on purpose.
seen: Fake posts claim a bank has closed, and customers rush to withdraw.
myth: It is the same as misinformation.
truth: Misinformation is a mistake. This is deliberate.
src: secplus 2.2

## Impersonation | attack | S2.2 C5.5 P4.8
is: Pretending to be someone else to get access or information.
seen: A person in a courier vest asks the front desk to open the server room.
near: Pretexting; Brand impersonation; Business email compromise
myth: It only happens online.
truth: A uniform and a confident voice work in person too.
src: cc 5.5; secplus 2.2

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

## Open service port | concept | S2.2 P2.2 Y1.2
is: A port that answers from outside because a service is listening.
seen: A scan of the office finds a database reachable from the internet.
myth: Every one is a hole.
truth: Some are needed. The risk is the ones nobody meant to expose.
src: secplus 2.2

## Side loading | attack | S2.3
is: Installing apps from outside the official store.
seen: A free version of a paid app comes from a link in a chat group.
near: Jailbreaking
myth: It is only a problem on rooted phones.
truth: Some phones allow it with one setting, and the store's checks are skipped.
src: secplus 2.3

## Jailbreaking | attack | S2.3 P4.9
is: Removing the built-in limits on a phone.
seen: A phone runs any app after its owner bypasses the maker's restrictions.
near: Side loading
myth: It makes the phone safer.
truth: It removes protections that keep apps apart. On Android it is called rooting.
src: secplus 2.3; rc 6.1

## Memory injection | attack | S2.3
is: Puts malicious code into a running program's memory.
seen: A normal-looking process starts making network calls nobody wrote.
near: Buffer overflow; Fileless malware
myth: A file scan will find it.
truth: Nothing may touch the disk, so tools must watch behavior.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.3

## Firmware | concept | S2.3 S3.1 P4.9
is: The software built into a device that starts its hardware.
seen: A router keeps a known hole because its maker stopped releasing updates.
myth: A factory reset fixes flaws in it.
truth: Only an update from the maker does.
src: secplus 2.3

## Resource reuse | concept | S2.3
is: Leftover data in memory or storage handed to the next user.
seen: A new virtual disk still holds pieces of another customer's files.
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
near: Worm; Virus; Baiting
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

## Fileless malware | attack | S2.4 Y1.2
is: Runs from memory and built-in tools instead of a saved file.
seen: An antivirus scan finds nothing, but a script tool keeps calling out.
near: Memory injection; Living off the land; Virus
myth: No file means no trace.
truth: Memory, command logs and behavior still show it.
up: MITRE ATT&CK: Defense Evasion
src: secplus 2.4

## Amplification attack | attack | S2.4 P4.2
is: Uses other servers to turn a small request into a flood at the victim.
seen: Thousands of DNS replies hit a site that never asked anything.
near: Denial of service
myth: The replying servers were hacked.
truth: They may only be misconfigured. The attacker forged the victim's address.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## DNS poisoning | attack | S2.4 P4.2
is: Plants a false answer so that a name leads to the wrong address.
seen: Staff type the bank's real address and land on a copy.
near: On-path attack; DNS tunneling
myth: The victim must have clicked a bad link.
truth: The name was right. The answer was wrong.
src: secplus 2.4

## Credential replay | attack | S2.4
is: Reuses captured login data to get in.
seen: A recorded login message is sent again an hour later and works.
near: Pass-the-hash; Relay attack; Credential stuffing
myth: The attacker must know the password.
truth: They only need to repeat what was captured. One-time values stop it.
src: secplus 2.4

## Directory traversal | attack | S2.4 P4.5 Y1.2 Y2.2
is: Uses paths such as ../ to read files outside the web folder.
seen: A log shows a request for ../../etc/passwd.
near: Local file inclusion; Command injection
myth: It needs a login.
truth: A badly checked file name is enough.
up: OWASP Top 10: Broken access control
src: secplus 2.4; cysa 2.2

## Account lockout | concept | S2.4 Y1.2
is: An account blocked after too many failed logins.
seen: Forty accounts lock within two minutes at night.
near: Brute force; Password spraying
myth: It is always a forgotten password.
truth: Many at once point to password guessing.
src: secplus 2.4

## Concurrent session | concept | S2.4 Y1.2
is: One account in use from two places at once.
seen: A user is at their desk while the same account is active in another city.
near: Impossible travel
myth: It proves an attack.
truth: It may be a phone and a laptop. Check devices and places.
src: secplus 2.4

## Missing logs | concept | S2.4 Y1.2
is: A gap where records should be.
seen: A server has no entries between 2 and 4 am, and nothing was restarted.
near: Defense evasion; Out-of-cycle logging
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

## Resource consumption | concept | S2.4 Y1.2
is: A sudden, unexplained use of CPU, memory or disk.
seen: An idle server runs at full power all weekend.
myth: It only means old hardware.
truth: It can be a cryptominer or an attack in progress.
up: MITRE ATT&CK: Impact
src: secplus 2.4

## Isolation | control | S2.5 C5.3
is: Cuts a system off so that it cannot affect others.
seen: A machine that acts strangely is moved to a network with no exits.
near: Containment; Network segmentation; Air gap
myth: It cleans the machine.
truth: It stops the spread. Cleaning comes next.
up: NIST CSF 2.0: Protect
src: cc 5.3; secplus 2.5

## Decommissioning | process | S2.5 S4.2 C5.4
is: Takes a system out of service safely.
seen: An old server is unplugged, wiped, and removed from DNS and the inventory.
near: End of life; Data sanitization
myth: Switching it off is enough.
truth: Accounts, records and data must go too.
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
