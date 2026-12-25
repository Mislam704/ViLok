use std::process::{Command, Output};

fn vilok(args: &[&str]) -> Output {
    Command::new(env!("CARGO_BIN_EXE_vilok"))
        .args(args)
        .output()
        .unwrap()
}

#[test]
fn check_and_run_price() {
    let checked = vilok(&["check", "examples/price.vilok"]);
    assert!(checked.status.success());
    assert!(String::from_utf8_lossy(&checked.stdout).contains("Check passed"));
    let ran = vilok(&["run", "examples/price.vilok"]);
    assert!(ran.status.success());
    assert!(ran.stdout.is_empty());
}

#[test]
fn bad_arguments_and_missing_files_fail() {
    for args in [
        vec![],
        vec!["run"],
        vec!["read", "examples/price.vilok"],
        vec!["check", "Cargo.toml"],
        vec!["run", "missing.vilok"],
        vec!["run", "examples/price.vilok", "extra"],
    ] {
        let output = vilok(&args);
        assert!(!output.status.success() && !output.stderr.is_empty());
    }
}
