//! UwUSuite for Slint apps: `Tokens`, `Ease`, `Type` and `Icons`, generated from tokens.css,
//! src/lib/type.ts and the icon vocabulary (docs/native.md). Take it as a build dependency and hand
//! the library to the Slint compiler:
//!
//! ```ignore
//! let config = slint_build::CompilerConfiguration::new()
//!     .with_library_paths([("uwusuite".into(), uwu_slint::LIBRARY.into())].into());
//! slint_build::compile_with_config("ui/main.slint", config).unwrap();
//! ```
//!
//! ```slint
//! import { Tokens, Ease, Type, Icons } from "@uwusuite";
//! ```

/// The library's index file, for `CompilerConfiguration::with_library_paths`.
pub const LIBRARY: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/ui/uwusuite.slint");

#[cfg(test)]
mod tests {
    #[test]
    fn library_and_generated_files_exist() {
        let ui = std::path::Path::new(super::LIBRARY).parent().unwrap();
        for file in [
            "uwusuite.slint",
            "tokens.slint",
            "icons.slint",
            "icons/settings.svg",
        ] {
            assert!(ui.join(file).is_file(), "{file}");
        }
    }
}
