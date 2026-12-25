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
    assert_eq!(ran.stdout, b"25\n");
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

#[test]
fn check_never_prompts_for_answers() {
    let out = vilok(&["check", "examples/shopping.vilok"]);
    assert!(out.status.success());
    assert_eq!(out.stdout, b"Check passed. No steps ran.\n");
}

#[test]
fn demo_runs_without_a_script_file() {
    use std::io::Write;
    use std::process::Stdio;
    let mut child = Command::new(env!("CARGO_BIN_EXE_vilok"))
        .arg("demo")
        .stdin(Stdio::piped())
        .stdout(Stdio::piped())
        .spawn()
        .unwrap();
    child.stdin.take().unwrap().write_all(b"15\n").unwrap();
    let output = child.wait_with_output().unwrap();
    assert!(output.status.success());
    assert!(output.stdout.ends_with(b"Correct!\n"));
}
