## Data classification | process | C5.1 S3.3
is: Labeling data by sensitivity so it gets the right protection.
seen: Files are marked Public, Internal or Restricted, and each label has its own rules.
myth: Everything should be labeled at the highest level to be safe.
truth: Over-labeling slows work and people stop taking the labels seriously.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 3.3

## Data masking | control | C5.1 S3.3
is: Hiding part of the data so it can be used without showing the real value.
seen: A support screen shows only the last four digits of a card.
near: Tokenization
myth: Masked data can always be reversed by the person viewing it.
truth: The viewer only gets the hidden form. The real value is not shown to them.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 1.4

## Tokenization | control | S3.3
is: Swapping a sensitive value for a stand-in, with the real one kept in a secure vault.
seen: A shop stores a random reference while the payment provider keeps the card number.
near: Data masking
myth: A token can be turned back into the original with the right math.
truth: There is no formula. Only the vault links the token to the real value.
up: NIST CSF 2.0: Protect
src: secplus 3.3

## Data sanitization | process | C5.1 C5.4 S4.2
is: Removing data so that it cannot be recovered.
seen: Old drives are overwritten or destroyed, and a certificate is filed.
myth: Deleting files and emptying the bin makes a drive safe to sell.
truth: That often leaves the data recoverable. Overwriting, crypto-erase or destruction is needed.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Data retention | process | S4.2 S3.3
is: Rules for how long data is kept and when it must be destroyed.
seen: Seven-year-old invoices are destroyed on schedule, while newer ones stay.
myth: Keeping all data forever is the safest choice.
truth: Old data adds cost, legal exposure and more to lose in a breach.
src: cc 5.1; secplus 4.2

## Data at rest | concept | S3.3
is: Data sitting in storage, such as on a disk or in a database.
seen: A stolen laptop gives up nothing because its drive is encrypted.
near: Data in transit
myth: TLS protects data stored on a server's disk.
truth: TLS protects data while it moves. Storage needs its own encryption.
src: cc 1.1; secplus 3.3

## Data in transit | concept | S3.3
is: Data moving across a network.
seen: Someone capturing cafe Wi-Fi sees only scrambled web traffic.
near: Data at rest
myth: Traffic inside the office does not need encryption.
truth: An intruder or insider can capture internal traffic too.
src: cc 1.1; secplus 3.3

## Symmetric encryption | concept | C5.1 S1.4
is: The same key encrypts and decrypts. Fast, but the key must be shared safely.
seen: A backup is locked and unlocked with one shared AES key.
near: Asymmetric encryption
myth: Symmetric encryption is weaker because it uses one key.
truth: AES-256 is very strong. The hard part is sharing the key safely.
up: NIST CSF 2.0: Protect
src: cc 5.1

## Asymmetric encryption | concept | C5.1 S1.4
is: A key pair, where what the public key locks only the private key can open.
seen: Anyone can send you a sealed message using a key you publish on your website.
near: Symmetric encryption
myth: To send someone a secret, encrypt it with your own private key.
truth: Use the recipient's public key. Your private key is for signing.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 1.4

## Hashing | concept | C5.1 S1.4 Y1.3
is: Turning data into a fixed-length fingerprint that cannot be reversed.
seen: A downloaded file's SHA-256 value is compared with the one on the publisher's page.
myth: Hashing is a kind of encryption you can decrypt with a key.
truth: There is no key and no way back. You can only hash again and compare.
up: NIST CSF 2.0: Protect
src: cc 5.1; secplus 1.4; cysa 1.3

## Salting | control | S1.4
is: Adding a unique random value to each password before hashing it.
seen: Two users chose the same password, yet their stored values are different.
myth: A salt has to be kept secret to work.
truth: It is stored beside the hash. It works by being unique, which defeats precomputed tables.
up: NIST CSF 2.0: Protect
src: secplus 1.4

## Digital signature | control | S1.4 C1.1
is: A hash signed with a private key, which proves who sent something and that it is unchanged.
seen: An installer refuses an update because it was altered after the publisher released it.
near: Non-repudiation
myth: A digital signature keeps a message secret.
truth: It proves origin and integrity. The message itself can still be read.
up: NIST CSF 2.0: Protect
src: cc 1.1; secplus 1.4

## Certificate authority | concept | S1.4
is: A trusted party that issues certificates linking a public key to an identity.
seen: A browser warns you because nobody it trusts vouches for the site's key.
myth: A padlock in the browser means the site is honest.
truth: It means the connection is encrypted to that domain. A scam site can have one too.
src: secplus 1.4

## Quantum-resistant cryptography | concept | C5.1
is: Algorithms designed to hold up against attacks by quantum computers.
seen: A bank plans to replace RSA for records that must stay secret for 30 years.
myth: Nothing needs to change until large quantum computers exist.
truth: Attackers can store encrypted data now and decrypt it later, so long-lived secrets need planning.
src: cc 5.1

## High availability | concept | S3.4
is: Design that keeps a service running when a part fails.
seen: One of two servers dies and customers notice nothing.
near: RTO
myth: High availability replaces backups.
truth: Copies kept in step also copy mistakes and ransomware. You still need backups.
src: secplus 3.4

## Hot site | concept | S3.4 C2.2
is: A fully equipped standby location, ready to take over almost at once.
seen: Within minutes of an outage, work continues in a second building with live copies.
myth: A cold site can take over as fast as a hot site.
truth: A cold site is mostly empty space. It needs equipment and data before it can work.
up: NIST CSF 2.0: Recover
src: cc 2.2

## Offline backup | control | S3.4 S2.5
is: A copy kept disconnected, so malware on the network cannot reach it.
seen: Ransomware encrypts the servers and the network copies, but not the drive in the safe.
myth: A backup counts as working once the job says it completed.
truth: Only a test restore proves that it can be used.
up: NIST CSF 2.0: Protect

## Asset inventory | process | C5.4 S4.2 Y2.1
is: A current list of hardware, software and data, with an owner for each.
seen: When a flaw is announced, the team knows in minutes which 14 machines are affected.
myth: An inventory is only needed by accounting.
truth: You cannot patch, watch or protect something you do not know you have.
up: NIST CSF 2.0: Identify
src: cc 5.4; cysa 2.1

## End of life | concept | C5.4 S4.2 S2.3 Y2.2
is: The point when a vendor stops supporting a product, so no more fixes arrive.
seen: A flaw is found in an old operating system and no patch will ever come.
myth: Unsupported software is safe if it still works well.
truth: New flaws keep being found, and they stay open for good.
src: cc 5.4; secplus 2.3; cysa 2.2

## Configuration baseline | control | C5.4 S4.1 Y2.4
is: An approved, documented secure setup that systems are compared against.
seen: A weekly check flags a server whose settings differ from the approved ones.
myth: Once set, a baseline never changes.
truth: It is updated through change management as threats and software change.
up: NIST CSF 2.0: Protect
src: cc 5.4; secplus 4.1
