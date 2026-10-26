import { hostsReleasesUrl, hostsRepositoryUrl } from "@/utils/constants/site";
import styles from "./HostsDocumentation.module.scss";

const HostsDocumentation = () => (
  <section
    className={styles.documentation}
    id="installation"
    aria-labelledby="installation-heading"
  >
    <div className={styles.inner}>
      <p className={styles.eyebrow} data-reveal>
        INSTALL / UPDATE / TROUBLESHOOT
      </p>
      <h2 id="installation-heading" data-reveal>
        GET UP AND RUNNING
      </h2>
      <p>
        Download only from the{" "}
        <a href="#download">official release assets above</a>. Choose the
        package for your operating system and processor. Available formats
        depend on the current release.
      </p>
      <nav className={styles.platforms} aria-label="Installation documentation">
        <a href="#macos-installation">macOS</a>
        <a href="#windows-installation">Windows</a>
        <a href="#linux-installation">Linux</a>
        <a href="#troubleshooting">Troubleshooting</a>
      </nav>

      <article id="macos-installation" className={styles.guide}>
        <h3>macOS installation</h3>
        <ol>
          <li>
            In Apple menu → About This Mac, check the processor. An Apple
            M-series chip needs ARM64; an Intel processor needs x64.
          </li>
          <li>
            Download the matching DMG from the download section, open it and
            drag <strong>Hosts Editor.app</strong> into{" "}
            <strong>Applications</strong>.
          </li>
          <li>
            Eject the disk image, then open Hosts Editor from Applications.
          </li>
          <li>
            If macOS blocks the launch, follow{" "}
            <a href="#macos-security">the approval instructions below</a>.
          </li>
        </ol>
        <details>
          <summary>Using a macOS ZIP package</summary>
          <p>
            If a matching ZIP is published, extract it with Archive Utility,
            move Hosts Editor.app into Applications and launch it there. The
            same macOS security checks apply. Do not run the app from inside the
            archive or the mounted DMG.
          </p>
        </details>
        <div className={styles.security} id="macos-security">
          <h4>Opening Hosts Editor when macOS blocks it</h4>
          <p>
            Hosts Editor is distributed with an ad hoc code signature (
            <code>identity: &quot;-&quot;</code>) and without Apple
            notarization. Code-signature integrity and notarization are
            different checks: a valid ad hoc signature does not identify an
            Apple-verified developer or mean Apple has screened the app for
            malware.
          </p>
          <p>
            A warning that Apple cannot verify the app is free of malware means
            the normal Apple trust checks could not establish that assurance. It
            does not by itself prove the download contains malware or is
            corrupted. Approve it only if you are confident it came from the
            official release and has not been altered.
          </p>
          <ol>
            <li>Try opening Hosts Editor from Applications.</li>
            <li>
              For an unverified-developer/notarization warning, close the
              warning without choosing Move to Bin/Trash.
            </li>
            <li>
              Open <strong>System Settings → Privacy &amp; Security</strong> and
              find the security message for Hosts Editor.
            </li>
            <li>
              Select <strong>Open Anyway</strong>, when available. Confirm the
              app name and follow the authentication and Open prompts.
            </li>
            <li>Launch Hosts Editor normally.</li>
          </ol>
          <p>
            The wording and available controls vary by macOS version. If Open
            Anyway is missing, try launching the app again and return to Privacy
            &amp; Security. A managed Mac may require your administrator’s help.
          </p>
          <p>
            An alert about detected malware, a damaged app or an invalid
            signature is a different problem. Use the{" "}
            <a href="#troubleshooting">troubleshooting guide</a> rather than
            treating it as a routine approval.
          </p>
          <a href="https://support.apple.com/en-us/102445">
            Apple: Safely open apps on your Mac
          </a>
        </div>
        <details>
          <summary>
            Why does macOS ask me to approve Hosts Editor after an update?
          </summary>
          <p>
            A newly downloaded version may be treated as new software because
            Hosts Editor is not Apple-notarized. Approval of one version does
            not guarantee approval of a later one; another approval is possible,
            but is not always required. This alone does not mean installation
            failed.
          </p>
          <p>
            Open the updated app from Applications once. If an unverified-app
            warning appears, close it and use System Settings → Privacy &amp;
            Security → Open Anyway, when available, following the steps above.
          </p>
        </details>
        <details>
          <summary>Updating and removing the macOS app</summary>
          <p>
            Check for updates in Settings. In the current 2.3.3 update workflow,
            the app downloads and verifies a matching DMG (or ZIP fallback).
            Quit &amp; Open Installer asks you to resolve unsaved changes, opens
            the package and closes Hosts Editor. You then replace the existing
            app in Applications manually. Opening the package does not finish
            installation.
          </p>
          <p>
            If you use an older version or the updater fails, download the
            current matching package here, close Hosts Editor and replace the
            app manually. Export important tabs/backups first. Normal app
            replacement is intended to keep the separate application data
            directory; it is not a substitute for your own backup.
          </p>
          <p>
            To remove the app, quit Hosts Editor and move Hosts Editor.app from
            Applications to the Bin. Application data is stored separately, and
            removing the app does not restore earlier system hosts entries.
          </p>
        </details>
      </article>

      <article id="windows-installation" className={styles.guide}>
        <h3>Windows installation</h3>
        <ol>
          <li>
            Open Settings → System → About and check System type. Choose x64 for
            Intel/AMD 64-bit PCs or ARM64 for Windows on ARM.
          </li>
          <li>
            Choose a published EXE/MSI installer or ZIP package in the download
            section. Formats and architectures without release assets are not
            offered.
          </li>
          <li>
            For an installer, launch the file and follow its prompts. For ZIP,
            use Extract All, keep the extracted folder together and launch Hosts
            Editor.exe from that folder.
          </li>
          <li>
            When applying changes to the protected Windows hosts file, approve
            the operating-system administrator prompt if expected. Merely
            editing a local configuration is separate from applying it.
          </li>
        </ol>
        <details>
          <summary>Microsoft Defender SmartScreen</summary>
          <p>
            SmartScreen may warn about an unfamiliar or unsigned download
            because it lacks an established reputation. The warning alone is not
            a malware verdict. Check the source and displayed publisher/file
            details before continuing. If Windows offers More info and Run
            anyway, use them only when you have verified the download; managed
            PCs may prohibit this.
          </p>
          <p>
            If Windows reports a detected threat, follow that specific warning.
            Keep Defender and SmartScreen enabled.
          </p>
          <a href="https://learn.microsoft.com/en-us/windows/security/operating-system-security/virus-and-threat-protection/microsoft-defender-smartscreen/">
            Microsoft: SmartScreen overview
          </a>
        </details>
        <details>
          <summary>Updating and uninstalling on Windows</summary>
          <p>
            Use Settings to check for updates. Depending on installation and
            signing, the current updater offers a supported restart/install
            action or opens/reveals a verified package for manual installation.
            Do not assume every portable or unsigned copy can install
            automatically.
          </p>
          <p>
            For a manual update, close the app before installing the new version
            or extracting a new ZIP into a separate folder. Preserve your
            previous copy until the new version opens correctly and export
            important backups first.
          </p>
          <p>
            For an installed copy, use Settings → Apps → Installed apps → Hosts
            Editor → Uninstall. For a portable ZIP copy, close the app and
            delete its extracted folder. User data is separate from the program,
            and removing it does not undo system hosts changes.
          </p>
        </details>
      </article>

      <article id="linux-installation" className={styles.guide}>
        <h3>Linux installation</h3>
        <p>
          Run <code>uname -m</code> in a terminal: <code>x86_64</code> means
          x64; <code>aarch64</code> or <code>arm64</code> means ARM64.
          Debian/Ubuntu calls x64 <code>amd64</code>.
        </p>
        <details open>
          <summary>AppImage</summary>
          <ol>
            <li>Download a matching AppImage when one is listed above.</li>
            <li>
              In the file manager’s Properties → Permissions, allow the file to
              run as a program, or use the exact downloaded filename in the
              terminal:
            </li>
          </ol>
          <pre>
            <code>
              {
                'chmod +x "./your-downloaded-file.AppImage"\n./your-downloaded-file.AppImage'
              }
            </code>
          </pre>
          <p>
            Replace the example filename with your actual download. FUSE/runtime
            requirements vary by distribution. If the app reports a missing
            runtime, consult your distribution’s documentation and the AppImage
            troubleshooting guide. Do not disable the Electron sandbox or run
            the graphical app as root to work around a launch failure.
          </p>
          <a href="https://docs.appimage.org/user-guide/run-appimages.html">
            AppImage: Running AppImages
          </a>
        </details>
        <details>
          <summary>DEB on Debian or Ubuntu</summary>
          <p>
            Download the matching DEB and open it with your distribution’s
            package installer. Alternatively, from the download folder, use the
            exact filename:
          </p>
          <pre>
            <code>{'sudo apt install "./your-downloaded-file.deb"'}</code>
          </pre>
          <p>
            This command is for Debian/Ubuntu systems with APT. Confirm the
            requested package changes. Launch Hosts Editor as your normal user
            from the applications menu.
          </p>
          <p>
            To find the package name for removal, inspect the downloaded
            package:
          </p>
          <pre>
            <code>
              {'dpkg-deb --field "./your-downloaded-file.deb" Package'}
            </code>
          </pre>
          <p>
            Then use <code>sudo apt remove package-name</code>, replacing{" "}
            <code>package-name</code> with the reported value, or use the
            graphical package manager.
          </p>
        </details>
        <details>
          <summary>Linux permissions, updates and removal</summary>
          <p>
            Writing <code>/etc/hosts</code> requires system authorization.
            Approve the app’s expected privilege prompt when applying changes.
            If authorization fails or is unavailable in your desktop session,
            check the error and report it; do not run the whole application as
            root.
          </p>
          <p>
            Check for updates in Settings. A compatible writable AppImage may
            support the existing native updater; other installations use a
            downloaded package and the system package manager or manual
            replacement. For a DEB update, install the new matching DEB through
            the same package-management workflow. For AppImage manual updates,
            close the old copy, make the new file executable and launch it
            before removing the old file.
          </p>
          <p>
            Remove an AppImage by deleting its file after closing it. Remove a
            DEB with your package manager. Application data and system hosts
            changes are separate from app removal.
          </p>
        </details>
      </article>

      <article id="troubleshooting" className={styles.guide}>
        <h3>Troubleshooting</h3>
        <details>
          <summary>macOS blocks an unverified application</summary>
          <p>
            For an unidentified-developer/notarization warning, follow{" "}
            <a href="#macos-security">macOS security approval</a>. If the
            warning says the app is damaged or contains malware, use the
            guidance for that specific failure.
          </p>
        </details>
        <details>
          <summary>The app cannot modify the hosts file</summary>
          <p>
            This is a permission/write problem, separate from launch approval.
            Check administrator authorization, the app’s error message and
            whether security policy prevents changes. Keep a backup of the
            current system hosts file. Do not change file permissions broadly or
            run the graphical app as root.
          </p>
        </details>
        <details>
          <summary>Wrong CPU architecture or unsupported platform</summary>
          <p>
            Download ARM64 for Apple Silicon/ARM devices and x64 for Intel/AMD
            64-bit devices. A missing package means that build is not published
            in the displayed release. Do not rename an installer to make it
            appear compatible.
          </p>
        </details>
        <details>
          <summary>Incomplete download or invalid code signature</summary>
          <p>
            Delete the incomplete downloaded package and download it again from
            the official release. If a signature/integrity check still fails,
            stop using that copy and report the exact error. A valid ad hoc
            signature is different from notarization. Do not remove quarantine
            attributes or disable security protections.
          </p>
        </details>
        <details>
          <summary>Update download or installation failed</summary>
          <p>
            Check the connection, available disk space, package architecture and
            release notes. Retry a failed download. If installation still fails,
            keep your existing app, export important backups and use the
            platform’s manual installation steps. On macOS, verify you replaced
            the app in Applications rather than reopening the old copy.
          </p>
        </details>
        <details>
          <summary>The app starts and then crashes</summary>
          <p>
            A runtime failure is different from Gatekeeper approval. Record the
            app version, OS version, processor, exact error and steps to
            reproduce. A fresh official download can rule out a damaged package;
            persistent crashes should be reported with sensitive configuration
            removed.
          </p>
        </details>
        <p>
          For bugs, use the app’s Help &amp; Feedback or{" "}
          <a href={`${hostsRepositoryUrl}/issues`}>official GitHub Issues</a>.
          Include OS, architecture, app version and reproduction steps, without
          publishing private hosts entries or credentials.
        </p>
        <p>
          <a href={hostsReleasesUrl}>
            Official releases and release-specific notes
          </a>
        </p>
      </article>
    </div>
  </section>
);

export default HostsDocumentation;
