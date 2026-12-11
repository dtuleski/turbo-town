# Xcode Cloud setup (one time, on a Mac)

Builds the DashDen iOS app in Apple's cloud and uploads it to TestFlight, so builds can be started
from App Store Connect in any browser (including on Windows).

## Who can do it

Someone with a Mac and Xcode (same major version as the last local builds), who is:

- a user in the DashDen App Store Connect team with the **App Manager** or **Admin** role and
  access to the DashDen app (App Store Connect > Users and Access);
- a collaborator on the GitHub repo `dtuleski/turbo-town`.

The repo owner must approve the Xcode Cloud GitHub app when Xcode asks (step 4); that is done
in a browser and works from Windows.

## Steps

1. Clone the repo and check out the branch that has this folder (`main` once merged).
2. Open `apps/mobile/ios/Runner.xcworkspace` in Xcode (the workspace, not the `.xcodeproj`).
   Opening it before running Flutter shows missing-file warnings; ignore them, Xcode Cloud runs
   `ci_post_clone.sh` first.
3. In Xcode: **Integrate > Create Workflow**, select the **Runner** app (bundle id
   `app.dashden.dashdenMobile`, team J6F96F7R3U).
4. Grant Xcode Cloud access to GitHub when asked; the repo owner approves the GitHub app for
   `dtuleski/turbo-town`.
5. Edit the default workflow:
   - **Start Conditions**: remove the branch trigger (manual starts only), or keep
     "Branch Changes" on `main` if every merge should produce a build.
   - **Environment**: latest release Xcode and macOS.
   - **Actions**: one **Archive** action, platform iOS, scheme **Runner**, distribution
     preparation **TestFlight (Internal Testing Only)** or **App Store Connect**.
   - **Post-Actions**: **TestFlight Internal Testing**, group `dashden-test-group`.
6. Save and click **Start Build**. The build number is the Xcode Cloud number plus 100
   (see `ci_post_clone.sh`), so the first one is 101.

## After setup

- Start builds from App Store Connect > DashDen > **Xcode Cloud** > the workflow > **Start Build**.
- Logs are in the same place. A failure in "Post-clone" points to `ci_post_clone.sh`.
- Remove the helper from App Store Connect and GitHub if they should not keep access.
- Signing is managed by Xcode Cloud; no certificates or keys are stored in the repo.
