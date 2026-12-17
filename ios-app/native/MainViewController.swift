import UIKit
import Capacitor
import AVFoundation

// The app's main screen: the standard Capacitor web view plus our own widget plugin.
class MainViewController: CAPBridgeViewController {
    override open func capacitorDidLoad() {
        bridge?.registerPluginInstance(NoorWidgetPlugin())
    }

    override func viewDidLoad() {
        super.viewDidLoad()
        // Quran recitation must play with the silent switch on and with the screen locked,
        // without cutting off music the person is already playing.
        let session = AVAudioSession.sharedInstance()
        try? session.setCategory(.playback, mode: .default, options: [.mixWithOthers])
        try? session.setActive(true)
    }
}
