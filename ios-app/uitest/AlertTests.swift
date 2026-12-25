import XCTest

final class AlertTests: XCTestCase {
    let app = XCUIApplication(bundleIdentifier: "com.ageandcalculate.noorprayer")
    let board = XCUIApplication(bundleIdentifier: "com.apple.springboard")
    var n = 0

    func shot(_ name: String) {
        n += 1
        let a = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        a.name = String(format: "%02d-%@", n, name)
        a.lifetime = .keepAlways
        add(a)
    }
    func note(_ s: String) { print("NOORTEST \(s)") }
    func debug(_ tag: String) {
        let t = app.webViews.staticTexts.containing(NSPredicate(format: "label BEGINSWITH 'DBG'")).firstMatch
        note("\(tag) \(t.exists ? t.label : "no debug text")")
    }
    @discardableResult func tapWeb(_ label: String, _ wait: Double = 15) -> Bool {
        let b = app.webViews.buttons[label].firstMatch
        let ok = b.waitForExistence(timeout: wait)
        note("tap '\(label)' exists=\(ok)")
        if ok { b.tap() } else { shot("missing") }
        return ok
    }
    func system(_ labels: [String], _ wait: Double) {
        let end = Date().addingTimeInterval(wait)
        while Date() < end {
            for l in labels where board.buttons[l].exists { note("system tap \(l)"); board.buttons[l].tap(); return }
            usleep(300_000)
        }
        note("no system prompt for \(labels)")
    }

    func testAlert() {
        app.launch()
        tapWeb("Continue", 60)
        tapWeb("Use my location")
        system(["Allow While Using App"], 6)
        _ = app.webViews.staticTexts["Prayer alerts"].waitForExistence(timeout: 25)
        shot("alerts-step")
        tapWeb("Continue")
        system(["Allow"], 10)
        tapWeb("Start")
        system(["Ask App Not to Track"], 25)
        sleep(4)
        shot("main"); debug("after welcome")
        tapWeb("Notifications are on")
        sleep(2)
        let test = app.webViews.buttons["Test alert and sound"].firstMatch
        for _ in 0..<6 where !test.isHittable { app.swipeUp(velocity: .slow) }
        shot("settings"); note("test hittable=\(test.isHittable)")
        test.tap()
        sleep(1); shot("after-tap"); debug("after tap")
        let ok = app.alerts.buttons["Ok"]
        note("message shown=\(ok.waitForExistence(timeout: 5))")
        if ok.exists { ok.tap() }
        var seen = false
        for i in 1...14 {
            sleep(1)
            let banner = board.otherElements["NotificationShortLookView"].exists
            if banner && !seen { seen = true; note("banner in app at \(i)s"); shot("banner-in-app") }
            if i % 3 == 0 { debug("wait \(i)") }
        }
        shot("after-wait"); note("RESULT in-app banner=\(seen)")

        // Second try: leave the app right after OK.
        test.tap()
        if ok.waitForExistence(timeout: 5) { ok.tap() }
        XCUIDevice.shared.press(.home)
        let b = board.otherElements["NotificationShortLookView"].waitForExistence(timeout: 14)
        shot("home"); note("RESULT home banner=\(b)")
        app.activate(); sleep(3); debug("end")
    }
}
