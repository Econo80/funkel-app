import LocalAuthentication
import SwiftUI

/// Shows a lock first and `content` once a grown-up has unlocked it:
/// with Face ID, Touch ID or the device's passcode when the device has one
/// (children can work out maths questions), otherwise with the maths gate.
/// Present it in a sheet: `GrownUpGate { GrownUpsView() }`.
struct GrownUpGate<Content: View>: View {
    @ViewBuilder let content: () -> Content

    @Environment(\.dismiss) private var dismiss
    @State private var isUnlocked = false

    var body: some View {
        if isUnlocked {
            content()
                .transition(.opacity)
        } else if DeviceLock.isAvailable {
            DeviceLockGateView(onUnlock: unlock, onCancel: { dismiss() })
        } else {
            GateView(onUnlock: unlock, onCancel: { dismiss() })
        }
    }

    private func unlock() {
        withAnimation(.easeInOut(duration: 0.25)) { isUnlocked = true }
    }
}

/// The device's own lock: Face ID or Touch ID, with the device passcode as the
/// fallback. Not in UI tests, which use the maths gate.
enum DeviceLock {
    enum Kind { case faceID, touchID, opticID, passcode }

    static var isAvailable: Bool {
        guard !AppLaunch.isUITesting else { return false }
        var error: NSError?
        return LAContext().canEvaluatePolicy(.deviceOwnerAuthentication, error: &error)
    }

    static var kind: Kind {
        let context = LAContext()
        var error: NSError?
        guard context.canEvaluatePolicy(.deviceOwnerAuthenticationWithBiometrics, error: &error) else { return .passcode }
        switch context.biometryType {
        case .faceID: return .faceID
        case .touchID: return .touchID
        case .opticID: return .opticID
        default: return .passcode
        }
    }

    /// Asks the system; true once the grown-up has unlocked.
    static func unlock() async -> Bool {
        let context = LAContext()
        context.localizedCancelTitle = String(localized: "editor.cancel")
        do {
            return try await context.evaluatePolicy(.deviceOwnerAuthentication, localizedReason: String(localized: "gate.unlock.reason"))
        } catch {
            return false
        }
    }
}

/// "Nur für Erwachsene": unlock with Face ID (or Touch ID / the passcode).
/// Asks right away; a button asks again after a cancel.
struct DeviceLockGateView: View {
    let onUnlock: () -> Void
    let onCancel: () -> Void

    @State private var isAsking = false
    @State private var failed = false

    private var buttonTitle: LocalizedStringKey {
        switch DeviceLock.kind {
        case .faceID: "gate.unlock.faceID"
        case .touchID: "gate.unlock.touchID"
        case .opticID: "gate.unlock.opticID"
        case .passcode: "gate.unlock.passcode"
        }
    }

    private var symbol: String {
        switch DeviceLock.kind {
        case .faceID: "faceid"
        case .touchID: "touchid"
        case .opticID: "opticid"
        case .passcode: "lock.fill"
        }
    }

    var body: some View {
        NavigationStack {
            VStack(spacing: 20) {
                Spacer(minLength: 0)
                Image(systemName: symbol)
                    .font(.system(size: 56, weight: .semibold))
                    .foregroundStyle(Palette.ink.opacity(0.75))
                    .accessibilityHidden(true)
                Text("gate.title")
                    .font(.funkelTitle)
                    .foregroundStyle(Palette.ink)
                Text(failed ? LocalizedStringKey("gate.unlock.failed") : LocalizedStringKey("gate.unlock.message"))
                    .font(.funkelBody)
                    .foregroundStyle(.secondary)
                    .multilineTextAlignment(.center)
                BigButton(title: buttonTitle, systemImage: symbol, color: Palette.ink, action: ask)
                    .disabled(isAsking)
                    .accessibilityIdentifier("gate-device-unlock")
                Spacer(minLength: 0)
            }
            .padding(24)
            .frame(maxWidth: 480)
            .frame(maxWidth: .infinity)
            .background(Palette.background.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("editor.cancel", action: onCancel)
                }
            }
        }
        .task { ask() }
    }

    private func ask() {
        guard !isAsking else { return }
        isAsking = true
        Task {
            let ok = await DeviceLock.unlock()
            isAsking = false
            if ok { onUnlock() } else { failed = true }
        }
    }
}

/// "Nur für Erwachsene" without a device lock: solve 14 × 7 to continue. A
/// wrong answer quietly swaps in a new question.
struct GateView: View {
    let onUnlock: () -> Void
    let onCancel: () -> Void

    @State private var challenge = GateChallenge.random()
    @State private var input = ""
    @State private var showsRetryHint = false

    private let columns = Array(repeating: GridItem(.flexible(), spacing: 12), count: 3)

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 18) {
                    Image(systemName: "lock.fill")
                        .font(.system(size: 40, weight: .bold))
                        .foregroundStyle(Palette.ink.opacity(0.7))
                        .padding(.top, 12)
                        .accessibilityHidden(true)

                    Text("gate.title")
                        .font(.funkelTitle)
                        .foregroundStyle(Palette.ink)
                    Text(showsRetryHint ? LocalizedStringKey("gate.wrong") : LocalizedStringKey("gate.message"))
                        .font(.funkelBody)
                        .foregroundStyle(.secondary)
                        .multilineTextAlignment(.center)

                    Text("gate.question \(challenge.a) \(challenge.b)")
                        .font(.funkelHeadline)
                        .foregroundStyle(Palette.ink)
                        .accessibilityIdentifier("gate-question")

                    Text(input.isEmpty ? "?" : input)
                        .font(.system(size: 40, weight: .heavy, design: .rounded))
                        .monospacedDigit()
                        .foregroundStyle(input.isEmpty ? Color.secondary : Palette.ink)
                        .frame(maxWidth: .infinity, minHeight: 72)
                        .funkelCard()

                    keypad

                    BigButton(title: "round.check", systemImage: "checkmark", color: Palette.ink, action: check)
                        .disabled(input.isEmpty)
                        .opacity(input.isEmpty ? 0.5 : 1)
                        .accessibilityIdentifier("gate-check")
                }
                .padding(24)
                .frame(maxWidth: 480)
                .frame(maxWidth: .infinity)
            }
            .background(Palette.background.ignoresSafeArea())
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("editor.cancel", action: onCancel)
                }
            }
        }
    }

    private var keypad: some View {
        LazyVGrid(columns: columns, spacing: 12) {
            ForEach(1...9, id: \.self) { digit in
                key(String(digit)) { append(digit) }
            }
            Color.clear.frame(height: 56)
            key("0") { append(0) }
            Button {
                if !input.isEmpty { input.removeLast() }
            } label: {
                Image(systemName: "delete.left.fill")
                    .font(.title2.weight(.bold))
                    .foregroundStyle(Palette.ink)
                    .frame(maxWidth: .infinity, minHeight: 56)
                    .funkelCard()
            }
            .buttonStyle(PressableStyle())
            .accessibilityLabel(Text("round.delete"))
        }
    }

    private func key(_ label: String, action: @escaping () -> Void) -> some View {
        Button(action: action) {
            Text(verbatim: label)
                .font(.system(size: 26, weight: .bold, design: .rounded))
                .foregroundStyle(Palette.ink)
                .frame(maxWidth: .infinity, minHeight: 56)
                .funkelCard()
        }
        .buttonStyle(PressableStyle())
        .accessibilityIdentifier("gate-key-\(label)")
    }

    private func append(_ digit: Int) {
        guard input.count < 4 else { return }
        input.append(String(digit))
    }

    private func check() {
        if challenge.isCorrect(input) {
            onUnlock()
        } else {
            showsRetryHint = true
            input = ""
            challenge = GateChallenge.random()
        }
    }
}
