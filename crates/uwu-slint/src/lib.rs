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

/// The generated library compiles with Slint and can be used from Rust (CI job `slint`).
#[cfg(test)]
mod compile {
    #[test]
    fn slint_compiles_the_library() {
        let out = std::env::temp_dir().join(format!("uwu-slint-check-{}.rs", std::process::id()));
        let config = slint_build::CompilerConfiguration::new()
            .with_library_paths([("uwusuite".into(), super::LIBRARY.into())].into());
        let input = concat!(env!("CARGO_MANIFEST_DIR"), "/tests/compile.slint");
        let result = slint_build::compile_with_output_path(input, &out, config);
        let _ = std::fs::remove_file(&out);
        result.expect("the library compiles");
    }
}
