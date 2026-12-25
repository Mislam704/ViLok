mod engine;

use std::{env, fs, io, path::Path, process::ExitCode};

const USAGE: &str = "Use 'vilok check price.vilok' or 'vilok run price.vilok'.";

fn read_source(path: &Path) -> Result<String, String> {
    // The caller grants access to this one source file on the command line.
    // No path from within the script can reach this function.
    if path.extension().is_none_or(|ext| ext != "vilok") {
        return Err("Choose a program file ending in .vilok.".into());
    }
    if !path.is_file() {
        return Err(format!(
            "Could not find a program at '{}'. Check the file name and folder.",
            path.display()
        ));
    }
    fs::read_to_string(path).map_err(|error| format!(
        "Could not read '{}'. Check that you can open it and that it is saved as UTF-8 text. ({error})",
        path.display()
    ))
}

fn cli() -> Result<(), String> {
    let mut args = env::args_os().skip(1);
    let command = args.next();
    let run = match command.as_deref().and_then(|s| s.to_str()) {
        Some("run") => true,
        Some("check") => false,
        Some("demo") if args.len() == 0 => {
            return engine::check(include_str!("../examples/quiz.vilok"))?
                .run(&mut io::stdin().lock(), &mut io::stdout().lock());
        }
        Some("--help" | "-h") => {
            println!(
                "ViLok {}\nTry a built-in quiz with 'vilok demo'.",
                env!("CARGO_PKG_VERSION")
            );
            println!("{USAGE}");
            return Ok(());
        }
        _ => return Err(USAGE.into()),
    };
    let file = args.next().ok_or(USAGE)?;
    if args.next().is_some() {
        return Err(USAGE.into());
    }
    let source = read_source(Path::new(&file))?;
    let program = engine::check(&source)?;
    if run {
        program.run(&mut io::stdin().lock(), &mut io::stdout().lock())?;
    } else {
        println!("Check passed. No steps ran.");
    }
    Ok(())
}

fn main() -> ExitCode {
    match cli() {
        Ok(()) => ExitCode::SUCCESS,
        Err(message) => {
            eprintln!("{message}");
            ExitCode::FAILURE
        }
    }
}
