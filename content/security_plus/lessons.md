## Kinds of control | S1.1
model: Ask two questions about any safeguard. What is it made of: technology, rules or something physical? What does it do: prevent, detect, correct, deter, direct or compensate?
flow: Technical: done by systems + Managerial: done by oversight and policy + Operational: done by people each day + Physical: done by things you can touch
trap: One control can serve several purposes. A visible camera both deters and detects. Choose the purpose the question describes.
example: A badge reader is a physical control that prevents. The report of denied badges is a detective one.
point: Category says how a control is built. Function says what it does.
point: The four categories are technical, managerial, operational and physical.
point: Compensating controls stand in when the first choice is not possible.
point: Directive controls tell people what to do. Deterrent controls discourage them.
src: secplus 1.1

## What security protects | S1.2
model: Every security goal comes back to three promises: secrets stay secret, facts stay true, and services stay up. Signing in, permissions and logging exist to keep those promises.
flow: Identify: claim a username > Authenticate: prove it > Authorize: check permissions > Account: record what was done
trap: Read the harm, not the attack. Data seen by the wrong person is confidentiality. Data changed is integrity. Data out of reach is availability.
example: Ransomware locks a clinic's files, so availability fails first. If the gang also leaks records, confidentiality fails too.
point: Privacy is not confidentiality: sharing data without consent breaks privacy even when it is encrypted.
point: Non-repudiation ties an action to one identity, so it cannot be denied later.
point: Two proofs of the same kind, such as a password and a PIN, are still one factor.
point: Protect data in all three states: stored, moving and in use.
src: secplus 1.2

## Changing things safely | S1.3
model: Most outages come from changes. A good process asks what could break, who agrees and how to go back.
flow: Request the change > Analyze the impact > Get approval > Test > Make the change in its window > Verify and document
trap: An approved change still needs a way back. Test the way back too.
example: A firewall update blocks payroll. The team restores the saved configuration within minutes.
point: Impact analysis looks at dependencies before anything moves.
point: Update diagrams and procedures, or the next change starts from wrong information.
point: A maintenance window limits the harm if something breaks.
point: Version control lets you see and undo a change.
src: secplus 1.3

## Cryptography in practice | S1.4
model: Match the tool to the need. Secrecy needs encryption, sameness needs a hash, and proof of origin needs a signature.
flow: Hash the message > Sign the hash with your private key > Send the message and signature > The receiver opens the signature with your public key > The receiver compares the hashes
trap: Encrypt with the recipient's public key. Sign with your own private key.
example: TLS uses slow asymmetric keys to agree on a fast symmetric key, then uses that for the traffic.
point: A TPM is built into one computer. An HSM serves many systems.
point: Salting makes equal passwords look different. Key stretching makes guessing slow.
point: A CRL is a list. OCSP asks about one certificate.
point: Steganography hides that a message exists. Encryption hides what it says.
src: secplus 1.4

## Who attacks and why | S2.1
model: Motive predicts behavior. Money moves fast, espionage stays quiet, causes want attention, and insiders already have access.
flow: Organized crime: money + Nation-state: espionage or disruption + Hacktivist: a cause + Insider: grievance, gain or accident + Shadow IT: convenience
trap: Shadow IT is not an attacker, but it opens doors that nobody is watching.
example: Design files leave slowly for months and no ransom note appears. That points to espionage.
point: Nation-states have time and money. Unskilled attackers use ready-made tools.
point: Hacktivists want attention for a cause.
point: Insiders already have access, so they are hard to notice.
point: Shadow IT usually means well and still creates risk.
src: secplus 2.1

## How attackers get in | S2.2
model: An attacker needs one open door: a message, a file, a supplier, a port or a person.
flow: Research the target > Prepare a lure > Deliver it > The victim acts > The attacker gains a foothold
trap: Name the channel. Email is phishing, voice is vishing, text is smishing, and a site the victims already visit is a watering hole.
example: A supplier's real mailbox sends new bank details. Nothing looks fake, so only a phone call catches it.
point: Misinformation is a mistake. Disinformation is deliberate.
point: A managed service provider can open a door into every client.
point: Default credentials and open ports need no skill to use.
point: Agentless tools leave nothing to patch on the device. Agents see more but need updates.
src: secplus 2.2

## Kinds of weakness | S2.3
model: Ask where the flaw lives: in the code, the web page, the hardware, the cloud setting or the age of the product.
flow: Application: overflow, race condition + Web: SQL injection, cross-site scripting + Hardware: firmware, end of life + Cloud: open storage, broad roles + Supply chain: flawed components
trap: SQL injection runs on the database side. Cross-site scripting runs in a visitor's browser.
example: A quote mark in a search box returns a database error. That is a clue to injection.
point: A race condition uses the gap between checking and using.
point: A zero-day has no fix yet, so detection and isolation matter most.
point: A virtual machine escape reaches the host and its other guests.
point: Side loading skips the store's checks. Jailbreaking removes the phone's limits.
src: secplus 2.3

## Signs of an attack | S2.4
model: Attacks leave patterns. The shape of the pattern, such as many accounts or many tries, names the attack.
flow: One account, many tries: brute force + Many accounts, one try: spraying + Correct on the first try, many accounts: stuffing + Two far places, short gap: impossible travel + Files renamed with a note: ransomware
trap: Count accounts and tries separately before you name a password attack.
example: Three hundred users each fail once in ten minutes. That is spraying, and lockout will not stop it.
point: A worm spreads alone. A virus needs a file. A Trojan needs you to run it.
point: A logic bomb waits for its trigger.
point: Missing logs are evidence too.
point: A downgrade forces weaker security. A collision finds two inputs with one hash.
src: secplus 2.4

## Shrinking the target | S2.5
model: Every service, right and open path you remove is one fewer thing to defend.
flow: Remove what is not needed > Change the defaults > Patch what stays > Limit rights > Separate sensitive systems > Monitor
trap: Segmentation and least privilege help even when no patch exists yet.
example: A flaw has no fix, so the server is limited to two known clients until one arrives.
point: An allow list blocks everything that is not approved.
point: Isolation separates one system. Segmentation separates groups.
point: Decommissioning includes accounts, data and DNS records.
point: A host firewall protects a laptop away from the office.
src: secplus 2.5

## Choosing an architecture | S3.1
model: Each model moves work and risk somewhere. Ask who patches it, who can reach it and what fails with it.
flow: On-premises: full control, all the work + Cloud: shared duties + Containers: fast, shared kernel + IoT: many, rarely patched + ICS: safety and uptime first
trap: Containers share the host kernel. Virtual machines each have their own.
example: A factory controller cannot be patched this year, so it is isolated and watched.
point: Serverless means that the provider runs the servers. Your code and rights are still yours.
point: An air gap is physical separation, and a USB drive can still cross it.
point: Embedded and real-time systems often cannot be patched or run agents.
point: Infrastructure as code repeats good settings, and mistakes, everywhere.
src: secplus 3.1

## Designing a safer network | S3.2
model: Assume something will get in. Zones, checks and small permissions decide how far it can go.
flow: Group systems by sensitivity > Put them in separate zones > Allow only needed traffic between zones > Check identity on every request > Watch the crossings
trap: A VLAN separates, but the rules between VLANs are what protect.
example: A web server in the DMZ can reach one database port and nothing else inside.
point: Public servers belong in a screened subnet, between the internet and the internal network.
point: Zero trust splits the decision (policy engine) from the gate (enforcement point).
point: Microsegmentation filters traffic between servers in the same network.
point: Fail-open keeps traffic moving. Fail-closed keeps it safe.
point: An IDS only alerts. An IPS sits in the path and can block.
src: secplus 3.2

## Protecting data | S3.3
model: Decide how sensitive data is, then protect it in each state: stored, moving and in use.
flow: Classify the data > Find where it is stored, used and sent > Choose a method that fits > Restrict who can reach it > Check that it works
trap: Masking hides a value from the viewer. Tokenization replaces it. Encryption can be reversed with a key. Hashing cannot be reversed.
example: A help desk sees 4 digits, which is masking. The shop stores a reference number, which is tokenization.
point: Geographic limits and access permissions decide who can reach data and from where.
point: Obfuscation makes data hard to understand without removing it.
point: Symmetric encryption is fast. Asymmetric encryption solves key sharing.
point: Data follows the laws of the place where it is held.
src: secplus 3.3

## Staying open for business | S3.4
model: Continuity keeps the work going. Disaster recovery brings the technology back. Two clocks guide both: how long you can be down, and how much data you can lose.
flow: Find the critical activities > Set RTO and RPO for each > Choose backups and sites to match > Test the plan > Fix what the test shows
trap: RTO looks forward to when service returns. RPO looks back to the last good copy.
example: An RPO of one hour means copies at least every hour. An RTO of four hours may justify a warm site.
point: Continuity keeps the business working. Disaster recovery restores the technology.
point: Placing sites far apart keeps one disaster from reaching both.
point: How often you copy data follows from RPO. Encrypt the copies as well.
point: Cold sites are cheap and slow. Hot sites are costly and fast.
point: Snapshots and replication help, but they do not replace backups.
src: secplus 3.4

## Securing computers and wireless | S4.1
model: Start from a known good state and notice when anything drifts from it.
flow: Establish a baseline > Deploy it > Maintain it > Detect drift > Correct it
trap: WPA3 improves the handshake, but a guest network still needs to be separate.
example: A weekly check finds remote desktop switched on where the baseline says off.
point: BYOD belongs to the employee. COPE and CYOD start from approved devices.
point: A site survey and a heat map show gaps and signal leaking outside.
point: Code signing proves who published an app, not that it is safe.
point: Validate input on the server, not only in the browser.
src: secplus 4.1

## Looking after equipment | S4.2
model: You can only protect what you know you have, from the day it arrives to the day it is destroyed.
flow: Acquire and approve > Record with an owner > Maintain and patch > Retire at end of life > Sanitize and dispose
trap: Deleting files is not sanitizing. Ask for proof of destruction.
example: Twelve old laptops are sold. Three still hold client files because the drives were only formatted.
point: Inventory comes first, because you cannot protect what you do not know.
point: End of support means no more fixes, so plan a replacement or isolate it.
point: A change needs an impact analysis, a test and a backout plan.
point: Sanitizing removes data. Certification proves that it was done.
src: secplus 4.2

## Handling vulnerabilities | S4.3
model: Finding flaws is the easy part. The skill is choosing which to fix first and proving that they are gone.
flow: Discover assets > Scan > Validate the findings > Prioritize by risk > Fix or mitigate > Scan again
trap: CVSS is severity. Add exposure, active use and business value before ranking.
example: A 7.5 on an internet-facing server that is being exploited goes before a 9.8 on an isolated lab box.
point: CVE names a flaw, CVSS scores it and CWE names the type of mistake.
point: Rescan after fixing, because a patch can fail.
point: Bug bounties and disclosure programs give outsiders a safe way to report.
point: Report to each audience: impact for managers, fixes for engineers.
src: secplus 4.3

## Watching systems | S4.4
model: Good monitoring shows a few alerts that matter instead of thousands that do not.
flow: Collect > Normalize and correlate > Alert > Investigate > Tune the rule
trap: Tuning narrows a rule. Switching it off makes a blind spot.
example: A nightly backup triggers a data-loss alarm. The rule excludes that one job, not all large transfers.
point: A SIEM gathers and correlates logs from many sources.
point: NetFlow shows who talked to whom. A packet capture shows what was said.
point: SCAP lets tools check settings in a common way.
point: Quarantine a compromised system before you investigate further.
src: secplus 4.4

## Strengthening defenses | S4.5
model: Each tool sees a different slice. Firewalls see connections, an IPS sees attack patterns, and EDR sees what happens on the device.
flow: Firewall: allow or block + IDS: alert only + IPS: alert and block + EDR: watch the device + DMARC: check mail claiming your domain + DLP: stop sensitive data leaving
trap: Rule order matters. In most firewalls the first match wins, so specific rules go above general ones.
example: A block for one address sits below an allow-all rule, so it never takes effect.
point: SPF checks the server, DKIM the signature, and DMARC sets the policy.
point: DNS filtering blocks whole domains. Web filtering can block pages.
point: NAC checks a device's health before it joins.
point: Pick the secure protocol and its port: SSH 22, not Telnet 23.
src: secplus 4.5

## Managing identity | S4.6
model: Prove who, decide what, and limit how long. Powerful accounts get the tightest version of all three.
flow: The user opens an app > The app sends them to the identity provider > The user proves who they are > The provider returns a signed statement > The app grants access by role
trap: Single sign-on is one sign-in for many apps. Federation extends that trust to another organization.
example: An engineer borrows admin rights for 30 minutes through a vault, and the session is recorded.
point: Identity proofing happens before the account exists.
point: SAML carries sign-in statements in XML. OAuth grants limited access.
point: Passkeys resist phishing because they work only on the real site.
point: Vaults hold privileged passwords and change them after use.
src: secplus 4.6

## Letting software do the work | S4.7
model: Automate what is frequent, clear and easy to reverse. Keep people on what is rare, unclear or destructive.
flow: Pick a repeated task > Write the steps down > Automate with limits > Watch the results > Widen it slowly
trap: Automation is one task. Orchestration links many tasks across tools.
example: A script disables the accounts of leavers each night, but asks a person before touching an executive's.
point: Automation saves time, but one failed platform can stop many processes.
point: A playbook is the plan for an incident. A runbook has the detailed steps for a task.
point: Undocumented scripts become technical debt.
point: Enrichment adds context so that people decide faster.
src: secplus 4.7

## Handling an incident | S4.8
model: Stop the spread, remove the cause, restore service, then learn. Skipping ahead lets the attacker back in.
flow: Preparation > Detection > Analysis > Containment > Eradication > Recovery > Lessons learned
trap: Isolate a machine from the network, but leave it on. Memory holds evidence.
example: A team wipes a laptop at once. The malware is gone, but so is the only record of how it got in.
point: Contain first, then remove the cause, then restore.
point: A legal hold stops normal deletion.
point: Root cause analysis asks why it was possible, not only what happened.
point: Threat hunting assumes that someone is already inside.
src: secplus 4.8

## Evidence for an investigation | S4.9
model: Each source answers one question. Firewall: which addresses? Device: which program? Application: which user? Packets: what content?
flow: Set the time window > Sync the clocks > Pull logs from each source > Line up the events > Test the story against the evidence
trap: NetFlow shows who talked and how much. Only a packet capture shows content.
example: The firewall shows a connection at 09:14. The laptop's own log shows which process made it.
point: Pick the source by the question you are asking.
point: Metadata shows when and by whom a file was made.
point: Dashboards show trends. Raw logs show proof.
point: Clocks must agree before events can be put in order.
src: secplus 4.9

## Direction from the top | S5.1
model: Governance decides where to go, risk management decides what could stop you, and compliance shows you kept the rules. They work best as one conversation.
flow: Leaders set goals > Risks to those goals are assessed > Policies and roles are assigned > Controls are run > Results are reported back
trap: The data owner is accountable and decides. The custodian runs the systems and follows the owner's decisions.
example: The head of HR decides who may see employee files. The database team applies that list.
point: Leaders stay accountable even when they hand the work to others.
point: Owners classify data and approve access. Custodians run the protections.
point: A controller decides why data is used. A processor follows instructions.
point: Boards, committees and government bodies can all have a governing role.
point: Policies come from the top, and exceptions are recorded.
src: secplus 5.1

## Risk in numbers | S5.2
model: Numbers let you compare a risk with the cost of fixing it.
flow: Find the asset value > Multiply by the exposure factor to get SLE > Estimate the yearly rate, ARO > Multiply SLE by ARO to get ALE > Compare ALE with the cost of the control
trap: SLE is one event. ALE is one year.
example: A $50,000 asset loses 40% in a flood, so SLE is $20,000. One flood in ten years makes ALE $2,000.
point: SLE is asset value times exposure factor. ALE is SLE times the yearly rate.
point: A control is worth its price when it cuts the yearly loss by more than it costs.
point: Appetite is the total risk you will take. Tolerance is the limit on one risk.
point: MTBF measures reliability. MTTR measures repair speed.
src: secplus 5.2

## Trusting suppliers | S5.3
model: Your supplier's weakness becomes yours. Check before signing, write it into the contract and keep checking.
flow: Assess the supplier > Agree the contract terms > Connect with limited access > Monitor during the contract > End access and recover data
trap: An SLA sets service targets. An NDA protects secrets. Neither lets you inspect, which needs a right to audit.
example: A payroll provider is breached. The contract requires notice in 24 hours, so you hear about it the same day.
point: An MSA holds general terms. A statement of work holds one project.
point: An MOU shows intent. An MOA assigns duties.
point: A questionnaire is a claim. An independent audit is evidence.
point: Declare conflicts of interest before choosing a supplier.
src: secplus 5.3

## Meeting obligations | S5.4
model: Compliance is showing that you did what a law, contract or standard requires.
flow: Find which rules apply > Map them to controls > Collect evidence > Report or attest > Correct the gaps
trap: Failing can mean fines, lost contracts and lost trust, not only a bad report.
example: A regulator allows 72 hours to report a breach. The clock starts when you become aware of it.
point: Internal reports guide you. External reports satisfy regulators and clients.
point: Attestation is a formal statement that requirements are met.
point: A person can ask for their data, and often ask for it to be erased.
point: Keep an inventory of what data you hold and for how long.
src: secplus 5.4

## Testing defenses | S5.5
model: Different tests answer different questions. A scan asks what might be weak. A penetration test asks what could happen. An audit asks whether controls are followed.
flow: Agree scope and permission > Test > Report the findings > Fix > Test again
trap: Internal teams know more. External teams are more independent. Good programs use both.
example: A red team reaches the finance server. The purple session afterwards adds the alert that was missing.
point: A scan lists weaknesses. A penetration test exploits them.
point: Red attacks, blue defends and purple does both together.
point: SAST reads the code. DAST tests the running app.
point: Internal audits help you improve. External ones give others confidence.
src: secplus 5.5

## People as a defense | S5.6
model: People report what they feel safe reporting. Good awareness work makes the right action easy, quick and appreciated.
flow: Learn the risks each role faces > Teach in short, regular lessons > Practice with simulations > Make reporting easy > Measure and adjust
trap: The best sign of progress is more and faster reporting, not only fewer clicks.
example: A clerk reports a strange invoice within two minutes, so the team blocks it before anyone else opens it.
point: Whaling targets executives, quishing hides in QR codes and vishing uses the voice.
point: Awareness reminds everyone. Training builds a skill for a role.
point: Tailgating goes unnoticed. Piggybacking is when someone lets you in.
point: Risky, unexpected and accidental behavior each need a different response.
src: secplus 5.6
