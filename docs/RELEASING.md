# Releasing Calendoc

## 1. Put the code on GitHub

Create an **empty, public** repository named `calendoc` under `UnnecessaryLabs` (no README, no license:
the project already has both), then:

```bash
cd calendoc
git init -b main
git add .
git commit -m "Calendoc 0.1.0"
git remote add origin https://github.com/UnnecessaryLabs/calendoc.git
git push -u origin main
```

The **CI** workflow runs `mvn verify` on Java 17 and 21 for every push and pull request.

## 2. Publish the demo (GitHub Pages)

Repository **Settings → Pages → Build and deployment**: *Deploy from a branch*, branch `main`,
folder `/docs`. A minute later the demo is at https://unnecessarylabs.github.io/calendoc/demo/.

## 3. (Optional) A dependency in five minutes with JitPack

Until Maven Central is set up, anyone can use a tagged version through JitPack:

```bash
git tag v0.1.0-beta.1 && git push origin v0.1.0-beta.1
```

```xml
<repositories>
    <repository>
        <id>jitpack.io</id>
        <url>https://jitpack.io</url>
    </repository>
</repositories>

<dependency>
    <groupId>com.github.UnnecessaryLabs</groupId>
    <artifactId>calendoc</artifactId>
    <version>v0.1.0-beta.1</version>
</dependency>
```

The first request triggers the build (see https://jitpack.io/#UnnecessaryLabs/calendoc). `jitpack.yml`
tells it to use Java 17.

## 4. Maven Central: one-time setup

1. **Account and namespace.** Sign in at https://central.sonatype.com **with GitHub**. Open
   *View Namespaces*: both `io.github.unnecessarylabs` (current) and `io.github.ozkan-gunduz` (old
   coordinates, still used for the relocation POM in `relocation/`) must be there and verified. To add
   one, click *Add Namespace*, enter it and follow the steps (create a temporary public repository with
   the given name under that user or organization; delete it after verification).
   The `groupId` in `pom.xml` must match the namespace exactly, letter case included.
2. **Token.** *View Account → Generate User Token*. Keep the username and password it shows.
3. **GPG key.** Maven Central requires signed files.

   ```bash
   gpg --full-generate-key                        # RSA, 4096 bits, your name and e-mail, a passphrase
   gpg --list-secret-keys --keyid-format=long     # the id after "rsa4096/"
   gpg --keyserver keyserver.ubuntu.com --send-keys <KEY_ID>
   gpg --armor --export-secret-keys <KEY_ID>      # copy the whole block, BEGIN to END
   ```
4. **GitHub secrets.** Repository *Settings → Secrets and variables → Actions → New repository secret*:

   | Name | Value |
   |---|---|
   | `CENTRAL_USERNAME` | token username from step 2 |
   | `CENTRAL_PASSWORD` | token password from step 2 |
   | `GPG_PRIVATE_KEY` | the exported block from step 3 |
   | `GPG_PASSPHRASE` | the key's passphrase |

## 5. Every release

```bash
git tag v0.1.0
git push origin v0.1.0
```

The **Release to Maven Central** workflow sets the version from the tag, builds sources and javadoc
jars, signs everything and uploads it. It waits until Central reports the version as published
(usually 5–30 minutes). Search can take a little longer to show it.

Check progress under *Actions* on GitHub and under *Deployments* on central.sonatype.com.

**If a release fails validation**, the portal lists why (a missing signature, POM field, …). Fix it,
delete the tag (`git tag -d v0.1.0 && git push origin :refs/tags/v0.1.0`) and tag again. A version
that reached Maven Central can never be changed or removed: release the fix as the next version.

## 6. After the release

- Create a GitHub Release from the tag with a few lines on what changed.
- Bump `<version>` in `pom.xml` to the next `-SNAPSHOT` (e.g. `0.2.0-SNAPSHOT`) on `main`.
- When the README's version numbers change, update the Quick start snippets.
