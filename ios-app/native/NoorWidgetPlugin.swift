import Foundation
import Capacitor
import WidgetKit

// Lets the web page hand the prayer times to the home screen / lock screen widget.
// The page calls NoorWidget.setData({ json }); the text is saved in the shared App Group and the widget reloads.
@objc(NoorWidgetPlugin)
public class NoorWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NoorWidgetPlugin"
    public let jsName = "NoorWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setData", returnType: CAPPluginReturnPromise)
    ]

    static let appGroup = "group.com.ageandcalculate.noorprayer"

    @objc func setData(_ call: CAPPluginCall) {
        guard let json = call.getString("json") else {
            call.reject("json is missing")
            return
        }
        guard let defaults = UserDefaults(suiteName: NoorWidgetPlugin.appGroup) else {
            call.reject("App Group is not available")
            return
        }
        defaults.set(json, forKey: "prayerData")
        defaults.synchronize()
        WidgetCenter.shared.reloadAllTimelines()
        let container = FileManager.default.containerURL(forSecurityApplicationGroupIdentifier: NoorWidgetPlugin.appGroup)
        let readBack = defaults.string(forKey: "prayerData")?.count ?? -1
        call.resolve(["saved": true, "container": container != nil, "readBack": readBack, "sent": json.count])
    }
}
