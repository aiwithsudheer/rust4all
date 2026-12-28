// One trace per lesson. Each annotated line is a step in a complete Rust program.
// @ separates the source line, title, explanation, and visual state.
// A challenge replaces one part of the source. The verification tool checks both versions.
const lessons = [];
function lesson(
  id,
  title,
  group,
  minutes,
  intro,
  reading,
  source,
  analogy,
  change,
  choices,
  answer,
  why,
) {
  const steps = [];
  const code = source
    .trim()
    .split("\n")
    .map((raw, line) => {
      const [rust, title, text, graph] = raw.split(" @ ");
      if (title) steps.push({ line, title, text, graph });
      return rust;
    })
    .join("\n");
  lessons.push({
    id,
    title,
    group,
    minutes,
    intro,
    url: "https://doc.rust-lang.org/book/" + reading + ".html",
    code,
    steps,
    analogy,
    change,
    choices,
    answer,
    why,
  });
}
lesson(
  "variables",
  "Variables & mutability",
  "Basics",
  3,
  "See how let, mut and shadowing change what a name can hold.",
  "ch03-01-variables-and-mutability",
  `
fn main() {
    let mut score = 10; @ Bind a name @ The name score holds an integer. The mut keyword gives us permission to assign a new value to this binding. @ score · i32:10
    score += 5; @ Update the same binding @ Rust reads 10, adds 5 and stores 15 back into score. Its type is still i32. @ old value:10 > operation:+ 5 > +score · i32:15
    let score = score.to_string(); @ Shadow the old name @ The right side reads the integer. A fresh let then introduces another score, this time an immutable String. @ ~old score:15 > to_string():convert > +new score · String:"15"
    println!("{score}"); @ Print the new value @ The output looks like a number, but the value we passed to the formatting macro is text. @ score · String:"15" > +stdout:15
}`,
  "Like JavaScript const, an ordinary let stops reassignment. Rust also lets a second let hide the old binding in the same scope, even with a different type.",
  ["let mut score = 10;", "let score = 10;"],
  ["It prints 15", "It fails to compile", "It prints 10"],
  1,
  "The += operation still writes to score. Without mut, Rust rejects that write before the program runs.",
);
lesson(
  "ownership",
  "Ownership & moves",
  "Memory",
  5,
  "Follow a String as its owner changes hands, without copying the text.",
  "ch04-01-what-is-ownership",
  `
fn main() {
    let x = String::from("Rust"); @ One buffer, one owner @ The local String holds a pointer, length and capacity. Its pointer leads to four bytes of text on the heap. @ x · String:len 4 > +heap A:Rust
    let y = x; @ Move ownership to y @ Assignment transfers responsibility for the same buffer. The old binding x cannot be read after this move. @ ~x:moved | y · String:len 4 > +heap A:Rust
    println!("{y}"); @ Read without moving @ The formatting machinery borrows y for this print. That leaves y free to keep owning its text. @ y:owner > heap A:Rust / +stdout:Rust
} @ Leave the scope @ Rust drops y at the end of the scope. Its buffer is freed once. There is no second owner to free it again. @ ~x:moved | ~y:dropped > ~heap A:released`,
  "Python assignment can leave two names pointing at the same list. Moving a Rust String leaves only the receiving binding able to use that String.",
  ['println!("{y}");', 'println!("{x}");'],
  ["It prints Rust", "It prints an empty line", "It fails to compile"],
  2,
  "x no longer owns a value after the move. Borrow with let y = &x or clone the String if both names must remain usable.",
);
lesson(
  "borrowing",
  "References & borrowing",
  "Memory",
  5,
  "Watch a shared borrow end and an exclusive borrow take its place.",
  "ch04-02-references-and-borrowing",
  `
fn main() {
    let mut x = 10; @ Start with one owner @ x holds 10. We can change it when there are no conflicting borrows. @ x · owner:10
    let y = &x; @ Lend shared access @ y refers to the integer in x. Reading through y reads that same integer. No second integer is created by the borrow. @ y · &i32:read > x · owner:10
    println!("{y}"); @ Find the last use @ This prints 10. Since nothing uses y later, its borrow can end here even though the name is still in scope. @ ~y:last use > x:10 / +stdout:10
    let z = &mut x; @ Lend exclusive access @ z now has the only active access to the integer. We must go through z until its last use. @ z · &mut i32:write > x:10
    *z += 1; @ Write through the reference @ The star follows the reference. Adding one changes the original integer. This is the last use of z. @ ~z:last use > +x:11
    println!("{x}"); @ Read x directly again @ Once z is no longer needed, we can read x. The earlier shared borrow must end before the write. Here the write is itself the last use of the exclusive reference. @ x:11 > +stdout:10, then 11
}`,
  "A reference resembles a pointer with checked access rules. It can stay at the same address while the permissions change.",
  ['println!("{x}");', 'println!("{y}");'],
  ["It prints 10 twice", "It fails to compile", "It prints 10 then 11"],
  1,
  "Reading y again would extend the shared borrow across the exclusive borrow of x. Rust rejects the conflict.",
);
lesson(
  "types",
  "Types & inference",
  "Basics",
  3,
  "Track the type behind a number and make a conversion explicit.",
  "ch03-02-data-types",
  `
fn main() {
    let berries: u8 = 200; @ Pick a small type @ A u8 is an unsigned eight-bit integer. It can represent every whole number from 0 through 255. @ berries · u8:200 | range:0 … 255
    let extra = 100u16; @ Let the suffix decide @ The u16 suffix tells the compiler the type. No separate annotation is needed. @ berries · u8:200 | extra · u16:100
    let total = u16::from(berries) + extra; @ Widen before adding @ Every u8 fits into a u16. The conversion makes both operands u16, and 300 fits in the result. @ converted · u16:200 | extra · u16:100 > +total · u16:300
    println!("{total}"); @ Keep the original @ Integers are Copy, so using berries in the conversion leaves the original u8 available. @ berries · u8:200 | +stdout:300
}`,
  "Java promotes small integers in arithmetic. Rust normally asks you to make conversions explicit when two integer types differ.",
  ["u16::from(berries) + extra", "berries + extra"],
  ["It fails to compile", "It rounds to 255", "It prints 300"],
  0,
  "Rust has no built-in addition of u8 and u16 here. Convert the smaller operand before adding.",
);
lesson(
  "functions",
  "Functions & returns",
  "Basics",
  3,
  "Follow an argument into a function and a value back out.",
  "ch03-03-how-functions-work",
  `
fn twice(n: i32) -> i32 {
    n * 2
}

fn main() {
    let price = 6; @ Bind the input @ price is an i32. The signature of twice tells the compiler which integer type the call needs. @ main · price:6
    let cost = twice(price); @ Call twice @ The integer is copied into n. The final expression n * 2 has no semicolon, so 12 flows back to cost. @ n:6 > n × 2:12 > +cost:12
    println!("{cost}"); @ Return to the caller @ The local n is gone. main still has price and can use cost as a separate integer. @ price:6 | cost:12 > +stdout:12
}`,
  "Rust lets the last expression supply the return value. An explicit return is useful when leaving a function early.",
  ["n * 2", "n * 2;"],
  ["It returns zero", "It prints 12", "It fails to compile"],
  2,
  "A semicolon discards the expression value here. The block would produce (), the unit type, while the signature promises i32.",
);
lesson(
  "control",
  "Loops & control flow",
  "Basics",
  4,
  "Step through a loop and see exactly where break sends a value.",
  "ch03-05-control-flow",
  `
fn main() {
    let mut n = 0; @ Initialize a counter @ The counter lives outside the loop so it keeps its value across iterations. @ n:0
    let prize = loop { @ Enter a loop expression @ This loop keeps going until a break runs. The value carried by break will become prize. @ n:0 | prize:waiting
        n += 1; @ Visit each number @ The first pass sets n to 1. The next pass sets n to 2. The third pass reaches 3. @ pass 1:1 > pass 2:2 > pass 3:3
        if n == 3 { @ Test the condition @ Only the third pass enters this block. On the first two, control went straight back to the loop. @ n = 1:false | n = 2:false | +n = 3:true
            break n * 10; @ Leave with a result @ break stops the loop and sends the expression value into the binding. @ n:3 > × 10:30 > +prize:30
        }
    };
    println!("{prize}"); @ Continue after the loop @ The value survives outside the loop because prize was bound in main. @ +stdout:30
}`,
  "In many languages a loop only performs work. A Rust loop can also compute a result, much like a function returning a value.",
  ["n == 3", "n == 2"],
  ["10", "20", "30"],
  1,
  "The second pass now takes the break branch, returning 2 × 10.",
);
lesson(
  "copy",
  "Copy vs. clone",
  "Memory",
  4,
  "Compare a small integer copy with an independent String buffer.",
  "ch04-01-what-is-ownership",
  `
fn main() {
    let a = 7; @ A small value @ An i32 stores the integer directly. @ a · i32:7
    let b = a; @ Copy automatically @ The Copy trait permits an implicit duplicate. Both integers are still usable. @ a · i32:7 | +b · i32:7
    let x = String::from("red"); @ Allocate text @ x owns a String with a buffer holding three bytes. @ x:owner > heap A:red
    let mut y = x.clone(); @ Clone deliberately @ Cloning this String copies its text into a second allocation. Both owners can be used independently. @ x:owner > heap A:red / y:owner > +heap B:red
    y.make_ascii_uppercase(); @ Change only the clone @ Editing the bytes in buffer B leaves buffer A untouched. @ x:owner > heap A:red / y:owner > +heap B:RED
    println!("{a} {b} {x} {y}"); @ Compare the results @ Both integers survived assignment and both Strings survived the clone. The text now differs. @ +stdout:7 7 red RED
}`,
  "Clone behavior depends on the type. A String clones its text, while cloning a shared pointer can just add another handle to the same allocation.",
  ["let mut y = x.clone();", "let mut y = x;"],
  ["Only y changes", "It fails to compile", "Both strings change"],
  1,
  "The assignment moves the String into y. The final println still tries to use x.",
);
lesson(
  "lifetimes",
  "Lifetimes",
  "Memory",
  5,
  "Trace how long a borrowed result can safely stay in use.",
  "ch10-03-lifetime-syntax",
  `
fn first<'a>(left: &'a str, _right: &str) -> &'a str {
    left
}

fn main() {
    let long = String::from("oak"); @ Create the outer owner @ The oak String lives to the end of main. The function signature connects its first input to the returned reference. @ outer · long:oak
    let word;
    {
        let short = String::from("ivy"); @ Open an inner scope @ The ivy String lives inside the braces. Both strings are available during the call. @ outer · long:oak / inner · short:ivy
        word = first(&long, &short); @ Trace the returned borrow @ The lifetime 'a shared by left and the return type allows the result to borrow long independently of short. @ word · &str:borrow > outer · long:oak / inner · short:ivy
    } @ Drop the short-lived owner @ short goes away at the brace. The result is still valid because the function only ties it to the first input. @ word:borrow > +long:oak / ~short:dropped
    println!("{word}"); @ Read the result @ A lifetime annotation describes a relationship. It never keeps either String alive for longer. @ +stdout:oak
}`,
  "Think of a lifetime as a constraint on how long a reference can be used. It gives the compiler information without creating a runtime timer.",
  ["first(&long, &short)", "first(&short, &long)"],
  ["It prints ivy", "It prints oak", "It fails to compile"],
  2,
  "The first argument would now be the short-lived String. The reference would outlive the value it points to.",
);
lesson(
  "strings",
  "Strings & slices",
  "Collections",
  5,
  "Zoom into the bytes of a String and borrow part of its text.",
  "ch08-02-strings",
  `
fn main() {
    let s = String::from("A🚀B"); @ Store three Unicode scalars @ A and B each occupy one byte. The rocket takes four bytes. A String stores UTF-8, so its length is six. @ byte 0:A | bytes 1..5:🚀 | byte 5:B
    let size = s.len(); @ Count bytes @ The byte sequence for the rocket is F0 9F 9A 80 in hexadecimal. The rocket’s first byte is at index 1. @ A:41 | 🚀:F0 9F 9A 80 | B:42 / +len:6
    let view = &s[1..5]; @ Borrow the whole rocket @ The start is inclusive and the end is exclusive. This &str points into the existing buffer, covering bytes 1 through 4. @ ~0:A | +1..5:🚀 | ~5:B / view · &str:4 bytes
    let count = s.chars().count(); @ Count Unicode scalars @ chars counts scalar values. A visible character can sometimes contain multiple scalars, such as a letter with a combining accent. @ first:A | second:🚀 | third:B
    println!("{size} {view} {count}"); @ Compare the measurements @ Six bytes hold these three scalars. A slice must start and end at valid UTF-8 boundaries. @ +stdout:6 🚀 3
}`,
  "Python indexes strings by Unicode code point. Rust str ranges use byte offsets. Use .get(range) to receive None for an invalid boundary.",
  ["&s[1..5]", "&s[1..2]"],
  ["It panics when run", "It prints 🚀", "It prints an empty slice"],
  0,
  "Byte 2 falls inside the four-byte rocket. The program compiles, but direct slicing checks the boundary at runtime.",
);
lesson(
  "enums",
  "Enums & match",
  "Types & traits",
  4,
  "Pick one variant and follow the matching branch to its result.",
  "ch06-02-match",
  `
enum Ticket {
    Free,
    Paid(u32),
}

fn main() {
    let tickets = [Ticket::Free, Ticket::Paid(8)]; @ Build two different tickets @ Each array element has the same type. Only the Paid variant carries a number. @ index 0:Free | index 1:Paid(8)
    for ticket in tickets { @ Process one at a time @ The loop gives us the free ticket first and the paid ticket second. @ first:Free > next:Paid(8)
        let price = match ticket { @ Choose an arm @ match inspects the variant. Every possible case must be covered, even if some seem unlikely. @ ticket:which variant?
            Ticket::Free => 0, @ Handle the free ticket @ This arm needs no payload. Its expression supplies zero to price on the first pass. @ Free:unit variant > +price:0
            Ticket::Paid(n) => n, @ Extract the amount @ On the second pass the pattern binds the number inside Paid to n. @ Paid(8):payload > n:8 > +price:8
        };
        println!("{price}"); @ Print once per pass @ Both match arms yield u32 values. The loop prints each price on its own line. @ stdout:0 > +stdout:8
    }
}`,
  "An enum selects one variant per value. An array can hold many such values at once. Rust variants can each carry data of a different shape.",
  ["Ticket::Paid(n) => n,", "Ticket::Paid(n) => n * 2,"],
  ["0 and 8", "0 and 16", "2 and 16"],
  1,
  "Only the Paid arm doubles the amount. The Free arm still gives 0.",
);

lesson(
  "structs",
  "Structs & methods",
  "Types & traits",
  4,
  "Combine fields into a value and call methods that borrow it.",
  "ch05-03-method-syntax",
  `
struct Cabin {
    bunks: u32,
    levels: u32,
}
impl Cabin {
    fn lodge(bunks: u32) -> Self {
        Self { bunks, levels: 3 }
    }
    fn beds(&self) -> u32 {
        self.bunks * self.levels
    }
}
fn main() {
    let mut cabin = Cabin::lodge(3); @ Build a lodge @ Call lodge on the type. It sets up three sleeping levels with three bunks on each. @ Cabin · bunks:3 | levels:3
    let before = cabin.beds(); @ Count the beds @ Rust borrows the cabin for &self. The method returns the total number of beds across all levels. @ bunks:3 | levels:3 > +before:9
    cabin.bunks = 5; @ Add bunks to each level @ The shared borrow has ended. We can change one field and leave the number of levels alone. @ +bunks:5 | levels:3
    println!("{before} {}", cabin.beds()); @ Compare both counts @ before still holds the old number. Calling beds again uses the current fields. @ before:9 | now:15 > +stdout:9 15
}`,
  "A struct holds fields, much like the instance data of a class. An impl block adds methods and associated functions. Visibility follows module boundaries.",
  ["fn beds(&self)", "fn beds(self)"],
  ["It prints 9 twice", "It prints 9 and 15", "It fails to compile"],
  2,
  "Passing self by value consumes this Cabin on the first call. Updating only the bunks field cannot restore the entire moved value.",
);
lesson(
  "generics",
  "Generics & bounds",
  "Types & traits",
  5,
  "Use one function with different types and see what a bound guarantees.",
  "ch10-01-syntax",
  `
use std::ops::Mul;

fn coverage<T>(rows: T, span: T) -> T
where T: Mul<Output = T>,
{
    rows * span
}

fn main() {
    let tiles = coverage(4u8, 7u8); @ Choose T for the first call @ Both arguments are u8. The bound requires u8 multiplied by u8 to return another u8. @ T:u8 > 4 × 7:Mul > +tiles:28
    let area = coverage(1.5f64, 2.0); @ Infer T again @ This call uses f64. T is consistent within each call, and can differ across calls. @ T:f64 > 1.5 × 2:Mul > +area:3
    println!("{tiles} {area}"); @ Combine the results @ We needed no custom Mul implementation. The number types already have one. The bound lets the generic function rely on it. @ tiles · u8:28 | area · f64:3 > +stdout:28 3
}`,
  "A type parameter is like a Java generic parameter. A trait bound tells Rust exactly which operations are valid inside the generic body.",
  ["coverage(4u8, 7u8)", "coverage(4u8, 7u16)"],
  ["It fails to compile", "It converts both to u16", "It converts both to u8"],
  0,
  "Both parameters share the same T. Explicit u8 and u16 arguments cannot fill one type parameter at the same time.",
);
lesson(
  "traits",
  "Traits & impl",
  "Types & traits",
  5,
  "Give two types the same behavior and call it through one interface.",
  "ch10-02-traits",
  `
trait Speak {
    fn voice(&self) -> &str;
    fn greet(&self) {
        println!("{}", self.voice());
    }
}
struct Owl;
struct Fox;
impl Speak for Owl {
    fn voice(&self) -> &str { "hoot" }
}
impl Speak for Fox {
    fn voice(&self) -> &str { "yip" }
}
fn main() {
    let pair: [&dyn Speak; 2] = [&Owl, &Fox]; @ Make a common view @ Both types implement Speak. Each trait object reference can find its concrete value and the methods for that type. @ &Owl:Speak | &Fox:Speak
    for animal in pair { @ Dispatch at runtime @ The loop sees &dyn Speak. It can invoke a behavior promised by Speak without naming Owl or Fox. @ &dyn Speak:animal > method:greet()
        animal.greet(); @ Reuse a default method @ Both types share greet. When it calls voice, the Owl implementation supplies hoot and the Fox implementation supplies yip. @ Owl.voice():hoot > +stdout:hoot / Fox.voice():yip > +stdout:yip
    }
}`,
  "A trait resembles an interface. A supertrait adds a requirement. For example, trait Student: Person lets a Student method rely on Person methods because implementors must satisfy both.",
  ["[&Owl, &Fox]", "[&Fox, &Owl]"],
  ["hoot then yip", "yip then hoot", "It fails to compile"],
  1,
  "The array accepts either implementation. Its element order determines the order of calls.",
);
lesson(
  "errors",
  "Option & Result",
  "Types & traits",
  5,
  "Separate a missing value from a failed operation and handle both.",
  "ch09-02-recoverable-errors-with-result",
  `
fn read(s: &str) -> Result<u8, &'static str> {
    let n = s.parse::<u8>().map_err(|_| "bad number")?;
    Ok(n)
}

fn main() {
    let inputs = ["42", "oops"]; @ Start with two text values @ Either input could fail to parse. Later we will also ask for an index that is missing. @ index 0:42 | index 1:oops
    for i in 0..3 { @ Request three positions @ The range visits 0, 1 and 2. Only the first two exist in this array. @ 0:present | 1:present | 2:missing
        match inputs.get(i) { @ Inspect the Option @ get returns Some with a reference when the index exists. None means there was no input at that index. @ 0:Some | 1:Some | 2:None
            Some(s) => println!("{:?}", read(s)), @ Parse each present value @ The ? operator in read extracts the success value or returns the mapped error early. Neither case panics. @ 42:parse > +Result:Ok(42) / oops:parse > !Result:Err("bad number")
            None => println!("missing"), @ Handle absence separately @ The last index has no text to parse. This arm prints a separate message. @ 2:None > +stdout:missing
        }
    }
}`,
  "Option resembles an optional or nullable value with an explicit absence case. Result includes the cause of failure in its Err variant.",
  ['"42", "oops"', '"42", "256"'],
  ["Ok(256)", 'Err("bad number")', "missing"],
  1,
  "The new text exists, but 256 exceeds the u8 maximum of 255. Parsing returns an error and map_err chooses our message.",
);
lesson(
  "vectors",
  "Vectors",
  "Collections",
  4,
  "Push and pop values while tracking length and available space.",
  "ch08-01-vectors",
  `
fn main() {
    let mut bag = Vec::with_capacity(3); @ Reserve storage @ The vector starts empty with space for at least three elements. Empty slots are not initialized values. @ len:0 | capacity:≥ 3 / ~0:empty | ~1:empty | ~2:empty
    bag.push(7); @ Append at the end @ 7 takes index 0. The vector now contains one initialized element. @ len:1 / +0:7 | ~1:empty | ~2:empty
    bag.push(9); @ Use the next slot @ 9 lands at index 1. The reserved space is enough, so no growth is needed for this push. @ len:2 / 0:7 | +1:9 | ~2:empty
    let last = bag.pop(); @ Take the last element @ pop transfers the last value out inside Some. The length falls, and the allocation remains available for reuse. @ len:1 | +last:Some(9) / 0:7 | ~1:empty | ~2:empty
    println!("{last:?} {bag:?}"); @ Inspect the remaining vector @ Here :? selects Debug formatting. The two placeholders display the Option and the vector. @ +stdout:Some(9) [7]
}`,
  "A Vec<T> is a growable, contiguous sequence like a C++ vector. An array [T; N] has a length fixed in its type.",
  ["let last = bag.pop();", "let last = bag.get(0);"],
  ["Some(7) [7, 9]", "Some(7) [9]", "Some(9) [7]"],
  0,
  "get borrows an element without removing it. Index 0 contains 7 and both entries remain in bag.",
);
lesson(
  "maps",
  "Hash maps",
  "Collections",
  4,
  "Watch a word become a key and count repeated sightings.",
  "ch08-03-hash-maps",
  `
use std::collections::HashMap;

fn main() {
    let mut visits = HashMap::new(); @ Start with no keys @ Rust infers the key and value types from the operations below. @ visits:empty
    for place in ["lake", "hill", "lake"] { @ Visit three places @ The first and third inputs are equal, so they will address the same map entry. @ stop 1:lake > stop 2:hill > stop 3:lake
        let n = visits.entry(place).or_insert(0); @ Get or create the count @ or_insert supplies 0 only for a missing key. On the third visit the lake count is already 1. Each call returns a mutable reference. @ lake:new 0 | hill:new 0 | lake:existing 1
        *n += 1; @ Update through the reference @ Each increment changes the count in the map. Two keys account for all three stops. @ +lake:2 | hill:1
    }
    println!("{:?}", visits.get("lake")); @ Look up a key @ A lookup gives an Option because a key might be missing. This one contains a reference to 2. @ key:lake > +stdout:Some(2)
}`,
  "Like a Python dictionary, a HashMap associates keys with values. Rust’s standard HashMap does not promise insertion order.",
  ['visits.get("lake")', 'visits.get("peak")'],
  ["Some(0)", "It panics", "None"],
  2,
  "get only looks up a key. The program never inserted peak, so the result is None.",
);
lesson(
  "closures",
  "Closures & iterators",
  "Advanced",
  5,
  "Follow values through a lazy pipeline and see what a closure captures.",
  "ch13-02-iterators",
  `
fn main() {
    let bonus = 2; @ Set up a captured value @ A closure can use a variable from its surrounding scope. @ bonus:2
    let add = |x: i32| x + bonus; @ Define the transformation @ The bars mark the parameter list. When called, the closure adds the captured bonus to its input. @ x:input > add: x + 2
    let items = [1, 2, 3].into_iter().map(add); @ Describe a pipeline @ map stores the closure in an iterator adapter. The values have not been transformed yet. @ input:1, 2, 3 > map(add):waiting
    let result: Vec<_> = items.filter(|n| *n > 3).collect(); @ Pull values through @ collect requests items. Each input is mapped and then tested. The result 3 is rejected while 4 and 5 pass. @ 1:3 > ~filter:skip / 2:4 > +filter:keep / 3:5 > +filter:keep
    println!("{result:?}"); @ Inspect the collection @ The collected vector owns the accepted numbers. The iterator was consumed. @ +stdout:[4, 5]
}`,
  "A closure is like a lambda. Rust iterator adapters such as map are lazy, unlike JavaScript Array.map which builds the output immediately.",
  ["let bonus = 2;", "let bonus = 1;"],
  ["[2, 3, 4]", "[3, 4]", "[4]"],
  2,
  "The mapped values become 2, 3 and 4. The filter requires strictly greater than 3.",
);
lesson(
  "pointers",
  "Smart pointers",
  "Advanced",
  5,
  "Contrast single ownership in Box with shared ownership in Rc.",
  "ch15-04-rc",
  `
use std::rc::Rc;

fn main() {
    let gem = Box::new(7); @ Own one allocation @ This Box owns space for the integer 7. The local handle points to that allocation. @ gem · Box:owner > heap A:7
    let a: Rc<i32> = Rc::from(gem); @ Switch ownership models @ Conversion consumes the box and moves the integer into a reference-counted allocation. The old box is gone. @ ~gem:consumed | a:owner > heap B:7 · count 1
    let b = Rc::clone(&a); @ Share the same allocation @ Rc::clone adds a strong handle. It does not duplicate the stored integer. @ a + b:2 owners > +heap B:7 · count 2
    drop(a); @ Release one handle @ Dropping a lowers the strong count. The value stays alive because b remains. @ ~a:dropped | b:owner > heap B:7 · count 1
    println!("{} {}", *b, Rc::strong_count(&b)); @ Follow the remaining pointer @ Dereferencing b reads 7. When b leaves scope the last strong owner goes away and the value is dropped. @ value:7 | count:1 > +stdout:7 1
}`,
  "Rc is a single-threaded reference-counted pointer, similar in purpose to C++ shared_ptr. For shared ownership across threads Rust offers Arc.",
  ["drop(a);", "drop(Rc::clone(&a));"],
  ["7 2", "7 1", "7 3"],
  0,
  "The temporary clone raises the count to three for a moment. Dropping it leaves both a and b alive.",
);
lesson(
  "threads",
  "Threads & channels",
  "Advanced",
  5,
  "Send an owned message between threads and track the handoff.",
  "ch16-02-message-passing",
  `
use std::sync::mpsc;
use std::thread;

fn main() {
    let (tx, rx) = mpsc::channel(); @ Open a channel @ The sender tx and receiver rx form two ends of a queue. We will follow one possible schedule. @ tx:sender > queue:empty > rx:receiver
    let worker = thread::spawn(move || { @ Start a worker @ The move closure takes ownership of tx. main keeps rx. The operating system determines when each thread runs. @ worker:tx | main:rx
        let msg = String::from("gate open"); @ Create a message @ The worker owns a String. No other thread can access that String yet. @ worker:gate open > queue:empty
        tx.send(msg).unwrap(); @ Transfer the message @ send consumes the String. In this schedule the queue holds it until main receives it. unwrap assumes the receiver is still connected. @ ~worker:moved > +queue:gate open
    });
    let text = rx.recv().unwrap(); @ Receive in main @ recv waits if needed. On success main owns the String. The worker can no longer use msg. @ queue:empty > +main:gate open
    worker.join().unwrap(); @ Wait for completion @ join waits for the worker to finish. A panic in the worker would turn the join result into an error. @ worker:finished > main:joined
    println!("{text}"); @ Print the message @ Only main prints. This output does not depend on which thread was scheduled first. @ +stdout:gate open
}`,
  "A channel is like a message queue. Sending this String moves ownership into the channel. Receiving it transfers ownership to main. No shared mutable String is needed.",
  ["tx.send(msg).unwrap();", 'tx.send(msg).unwrap(); println!("{msg}");'],
  ["gate open twice", "It fails to compile", "It prints once"],
  1,
  "The worker tries to print a String it has already sent. Clone before sending if the worker needs its own copy.",
);
lesson(
  "debug",
  "Macros & debugging",
  "Basics",
  3,
  "Trace an expression through dbg!, then compare two output streams.",
  "ch05-02-example-structs",
  `
#[derive(Debug)]
struct Ration { left: u32 }

fn main() {
    let hikers = 4; @ Count the hikers @ The group shares a bag of 18 snacks. Each hiker eats one on the trail. @ snacks:18 | hikers:4
    let left = dbg!(18 - hikers); @ Inspect the remainder @ dbg! evaluates the subtraction once. It reports the expression and value to standard error, then returns 14. @ 18 − 4:14 > stderr:18 - hikers = 14 / +left:14
    let bag = Ration { left }; @ Pack the remaining snacks @ Field shorthand assigns left to the field of the same name. Deriving Debug lets us inspect the whole ration. @ bag · Ration:left = 14
    dbg!(&bag); @ Borrow while debugging @ dbg! takes its input by value. Giving it a reference keeps bag available for the next print. @ &bag:borrow > stderr:Ration { left: 14 }
    println!("Spare snacks: {}", bag.left); @ Print a message for hikers @ Only the final message goes to standard output. The two diagnostics stay on standard error. @ +stdout:Spare snacks: 14
}`,
  "A diagnostic print normally gives no result. The dbg! macro returns its input and can also show the original expression.",
  ["dbg!(&bag);", "dbg!(bag);"],
  ["It fails to compile", "It prints twice as much", "Nothing changes"],
  0,
  "Passing bag by value moves it into dbg!. We discard the returned Ration and then try to read a field of the moved value.",
);
