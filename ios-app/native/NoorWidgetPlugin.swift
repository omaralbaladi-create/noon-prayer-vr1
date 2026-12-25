import Foundation
import UIKit
import Capacitor
import WidgetKit
import CoreLocation
import UserNotifications

// Lets the web page hand the prayer times to the home screen / lock screen widget.
// The page calls NoorWidget.setData({ json }); the text is saved in the shared App Group and the widget reloads.
@objc(NoorWidgetPlugin)
public class NoorWidgetPlugin: CAPPlugin, CAPBridgedPlugin {
    public let identifier = "NoorWidgetPlugin"
    public let jsName = "NoorWidget"
    public let pluginMethods: [CAPPluginMethod] = [
        CAPPluginMethod(name: "setData", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "openNotificationSettings", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "notificationStatus", returnType: CAPPluginReturnPromise),
        CAPPluginMethod(name: "cityName", returnType: CAPPluginReturnPromise)
    ]

    private let geocoder = CLGeocoder()

    static let appGroup = "group.com.ageandcalculate.noorprayer"

    // iOS asks "Allow notifications?" only once. After a "no", only the iPhone's Settings can turn them on, so open that page.
    @objc func openNotificationSettings(_ call: CAPPluginCall) {
        DispatchQueue.main.async {
            var address = UIApplication.openSettingsURLString
            if #available(iOS 16.0, *) {
                address = UIApplication.openNotificationSettingsURLString
            }
            guard let url = URL(string: address) else {
                call.reject("settings page is not available")
                return
            }
            UIApplication.shared.open(url, options: [:]) { opened in
                call.resolve(["opened": opened])
            }
        }
    }

    // "Allowed" is not the whole story: banners, sounds or the Lock Screen can be switched off one by one in Settings.
    @objc func notificationStatus(_ call: CAPPluginCall) {
        UNUserNotificationCenter.current().getNotificationSettings { s in
            call.resolve([
                "banners": s.alertSetting == .enabled && s.alertStyle != .none,
                "sounds": s.soundSetting == .enabled,
                "lockScreen": s.lockScreenSetting == .enabled,
                "summary": s.scheduledDeliverySetting == .enabled
            ])
        }
    }

    // The town for a position, from Apple's geocoder. An empty name means it could not be found (for example offline).
    @objc func cityName(_ call: CAPPluginCall) {
        guard let lat = call.getDouble("lat"), let lng = call.getDouble("lng") else {
            call.reject("position is missing")
            return
        }
        let locale = Locale(identifier: call.getString("lang") ?? "en")
        geocoder.reverseGeocodeLocation(CLLocation(latitude: lat, longitude: lng), preferredLocale: locale) { places, _ in
            let place = places?.first
            let name = place?.locality ?? place?.subAdministrativeArea ?? place?.administrativeArea ?? ""
            call.resolve(["name": name])
        }
    }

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
        WidgetCenter.shared.reloadAllTimelines()
        call.resolve(["saved": true])
    }
}
