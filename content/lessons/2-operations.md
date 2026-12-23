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

## Letting software do the work | S4.7 Y1.5
model: Automate what is frequent, clear and easy to reverse. Keep people on what is rare, unclear or destructive.
flow: Pick a repeated task > Write the steps down > Automate with limits > Watch the results > Widen it slowly
trap: Automation is one task. Orchestration links many tasks across tools.
example: A script disables the accounts of leavers each night, but asks a person before touching an executive's.
point: Automation saves time, but one failed platform can stop many processes.
point: A playbook is the plan for an incident. A runbook has the detailed steps for a task.
point: Undocumented scripts become technical debt.
point: Enrichment adds context so that people decide faster.
src: secplus 4.7; cysa 1.5

## Handling an incident | S4.8 Y3.2
model: Stop the spread, remove the cause, restore service, then learn. Skipping ahead lets the attacker back in.
flow: Preparation > Detection > Analysis > Containment > Eradication > Recovery > Lessons learned
trap: Isolate a machine from the network, but leave it on. Memory holds evidence.
example: A server is restored before the stolen password is changed. The attacker returns the same night.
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
