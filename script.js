

// GET HTML ELEMENTS
// ========================================

const registerView = document.getElementById("registerView");
const loginView = document.getElementById("loginView");
const dashboardView = document.getElementById("dashboardView");

let dashboardActive = false;
let currentUser = null;

let studentProfile = {
    name: "Student Name",
    registerNumber: "",
    mobile: "",
    email: "",
    course: "B.Tech Artificial Intelligence",
    role: "student"
};

// ========================================
// SUPABASE INITIALIZATION
// ========================================

const SUPABASE_URL = "https://ajdhhhcyjcaxgpodzulo.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
    "sb_publishable_-CDU77iK1PAKMIQWqoDysg_v-dJBCSQ";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

console.log("Supabase client initialized");

let currentSubject = "Python Programming";
let currentChapter = "";
let activeQuiz = null;
let currentSubtopic = null;

// Store the current chatbot conversation
let chatHistory = [];


// ========================================
// FORM MESSAGE HELPER
// ========================================

function setFormMessage(elementId, message, type = "") {
    const element = document.getElementById(elementId);

    if (!element) return;

    element.className = type
        ? `form-message ${type}`
        : "form-message";

    element.textContent = message;
}


// ========================================
// LOAD STUDENT PROFILE FROM SUPABASE
// ========================================

async function loadStudentProfile(user) {

    if (!user) {
        throw new Error("No authenticated student found. Please log in again.");
    }

    const { data, error } = await supabaseClient
        .from("student_profiles")
        .select("id, full_name, register_number, mobile, course, role")
        .eq("id", user.id)
        .single();

    if (error) {
        throw new Error(
            "Your account was authenticated, but the student profile could not be loaded. " +
            "Check the student_profiles table and its trigger. " +
            error.message
        );
    }

    currentUser = user;

    studentProfile = {
        id: data.id,
        name: data.full_name,
        registerNumber: data.register_number,
        mobile: data.mobile || "",
        email: user.email || "",
        course: data.course || "",
        role: data.role || "student"
    };

    updateDashboardDetails();
}


// ========================================
// UPDATE DASHBOARD DETAILS
// ========================================

function updateDashboardDetails() {

    document.getElementById("sidebarStudentName").textContent =
        studentProfile.name;

    document.getElementById("sidebarStudentCourse").textContent =
        studentProfile.course;

    document.getElementById("profileAvatar").textContent =
        studentProfile.name.trim().charAt(0).toUpperCase() || "S";

    document.getElementById("dashboardGreeting").textContent =
        `Welcome Back, ${studentProfile.name}!`;

    document.getElementById("dashboardName").textContent =
        studentProfile.name;

    document.getElementById("dashboardEmail").textContent =
        studentProfile.email || "Not added";

    document.getElementById("dashboardCourse").textContent =
        studentProfile.course;

    document.getElementById("dashboardRegNo").textContent =
        studentProfile.registerNumber || "Not added";
}


// ========================================
// SHOW REGISTER OR LOGIN PAGE
// ========================================

function showView(view) {

    const isRegister = view === "register";

    registerView.classList.toggle("hidden", !isRegister);
    loginView.classList.toggle("hidden", isRegister);
    dashboardView.classList.add("hidden");

    document.querySelector(".footer").classList.remove("hidden");

    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
document.getElementById("materialsPage").classList.add("hidden");
    dashboardActive = false;
document.getElementById("quizPage").classList.add("hidden");
    history.replaceState(
        null,
        "",
        isRegister ? "#register" : "#login"
    );
document.getElementById("performancePage").classList.add("hidden");
    window.scrollTo(0, 0);
}


// ========================================
// SHOW STUDENT DASHBOARD
// ========================================

function showDashboard() {

    registerView.classList.add("hidden");
    loginView.classList.add("hidden");
    dashboardView.classList.remove("hidden");

    document.querySelector(".footer").classList.add("hidden");

    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");
    document.getElementById("performancePage").classList.add("hidden");
    dashboardActive = true;

    updateDashboardDetails();

    history.replaceState(null, "", "#dashboard");

    window.scrollTo(0, 0);
}


// ========================================
// NAVIGATION BUTTONS
// ========================================

document.querySelectorAll("[data-show]").forEach(button => {

    button.addEventListener("click", () => {
        showView(button.dataset.show);
    });

});


// ========================================
// LOGO CLICK
// ========================================

document.getElementById("homeLink").addEventListener("click", event => {

    event.preventDefault();

    if (dashboardActive) {
        showDashboard();
    } else {
        showView("register");
    }

});


// ========================================
// STUDENT REGISTRATION
// REAL SUPABASE AUTHENTICATION
// ========================================

document.getElementById("registerForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        const password =
            document.getElementById("registerPassword").value;

        const confirm =
            document.getElementById("confirmPassword").value;

        if (!form.reportValidity()) return;

        if (password.length < 8) {

            setFormMessage(
                "registerMessage",
                "Password must contain at least 8 characters."
            );

            return;
        }

        if (password !== confirm) {

            setFormMessage(
                "registerMessage",
                "Passwords do not match."
            );

            return;
        }

        const studentDetails = {

            full_name: form.elements.name.value.trim(),

            register_number:
                form.elements.registerNumber.value.trim(),

            mobile:
                form.elements.mobile.value.trim(),

            course:
                form.elements.course.value.trim()

        };

        const email = form.elements.email.value.trim();

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            setFormMessage(
                "registerMessage",
                "Creating your account..."
            );

            const { data, error } =
                await supabaseClient.auth.signUp({

                    email: email,

                    password: password,

                    options: {
                        data: studentDetails
                    }

                });

            if (error) throw error;

            if (!data.user) {
                throw new Error(
                    "Supabase did not return a new user account."
                );
            }

            form.reset();

            // Email confirmation disabled:
            // Supabase may provide a session immediately.

            if (data.session) {

                await loadStudentProfile(data.user);

                setFormMessage(
                    "registerMessage",
                    "Registration successful!",
                    "success"
                );

                showDashboard();

            } else {

                // Email confirmation enabled.

                showView("login");

                setFormMessage(
                    "loginMessage",
                    "Account created successfully. Check your email and confirm your account before logging in.",
                    "success"
                );

            }

        } catch (error) {

            console.error("Registration error:", error);

            setFormMessage(
                "registerMessage",
                error.message || "Registration failed. Please try again."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    }
);


// ========================================
// STUDENT LOGIN
// REAL SUPABASE AUTHENTICATION
// ========================================

document.getElementById("loginForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        if (!form.reportValidity()) return;

        const email = form.elements.email.value.trim();

        const password = form.elements.password.value;

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            setFormMessage(
                "loginMessage",
                "Signing in..."
            );

            const { data, error } =
                await supabaseClient.auth.signInWithPassword({

                    email: email,

                    password: password

                });

            if (error) throw error;

            await loadStudentProfile(data.user);

            setFormMessage("loginMessage", "");

            showDashboard();

        } catch (error) {

            console.error("Login error:", error);

            setFormMessage(
                "loginMessage",
                error.message || "Login failed. Check your email and password."
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    }
);


// ========================================
// STUDENT LOGOUT
// ========================================

document.getElementById("dashboardLogout").addEventListener(
    "click",
    async () => {

        try {

            const { error } =
                await supabaseClient.auth.signOut();

            if (error) throw error;

            currentUser = null;

            studentProfile = {
                name: "Student Name",
                registerNumber: "",
                mobile: "",
                email: "",
                course: "B.Tech Artificial Intelligence",
                role: "student"

            };

            document.getElementById("loginForm").reset();

            showView("login");

        } catch (error) {

            console.error("Logout error:", error);

            alert("Could not log out: " + error.message);

        }

    }
);


// ========================================
// OPEN CHANGE DETAILS POPUP
// ========================================

document.getElementById("openEditDetails").addEventListener(
    "click",
    () => {

        const form =
            document.getElementById("editDetailsForm");

        form.elements.name.value =
            studentProfile.name;

        form.elements.registerNumber.value =
            studentProfile.registerNumber;

        form.elements.mobile.value =
            studentProfile.mobile;

        form.elements.email.value =
            studentProfile.email;

        form.elements.course.value =
            studentProfile.course;

        document.getElementById("editModal")
            .classList.remove("hidden");

    }
);


// ========================================
// CLOSE EDIT DETAILS POPUP
// ========================================

document.getElementById("closeEditModal").addEventListener(
    "click",
    () => {

        document.getElementById("editModal")
            .classList.add("hidden");

    }
);


// ========================================
// SAVE UPDATED STUDENT DETAILS
// ========================================

document.getElementById("editDetailsForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        if (!form.reportValidity()) return;

        if (!currentUser) {

            alert("Your session has expired. Please log in again.");

            return;
        }

        const updatedDetails = {

            full_name:
                form.elements.name.value.trim(),

            register_number:
                form.elements.registerNumber.value.trim(),

            mobile:
                form.elements.mobile.value.trim(),

            course:
                form.elements.course.value.trim()

        };

        const newEmail =
            form.elements.email.value.trim();

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            const { data, error } = await supabaseClient
                .from("student_profiles")
                .update(updatedDetails)
                .eq("id", currentUser.id)
                .select("id, full_name, register_number, mobile, course")
                .single();

            if (error) throw error;

            let emailNotice = "";

            if (newEmail && newEmail !== currentUser.email) {

                const {
                    data: emailData,
                    error: emailError
                } = await supabaseClient.auth.updateUser({

                    email: newEmail

                });

                if (emailError) throw emailError;

                if (emailData.user) {
                    currentUser = emailData.user;
                }

                emailNotice =
                    " Your email-change request was submitted. Follow the confirmation email before using the new email to sign in.";

            }

            studentProfile = {

                id: data.id,

                name: data.full_name,

                registerNumber: data.register_number,

                mobile: data.mobile || "",

                email: currentUser.email || "",

                course: data.course || "B.Tech Artificial Intelligence",

                role: studentProfile.role || "student"


            };

            updateDashboardDetails();

            document.getElementById("editModal")
                .classList.add("hidden");

            alert(
                "Student details updated successfully." + emailNotice
            );

        } catch (error) {

            console.error("Profile update error:", error);

            alert(
                "Could not update student details: " + error.message
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    }
);


// ========================================
// FORGOT PASSWORD
// ========================================

document.getElementById("forgotBtn").addEventListener(
    "click",
    () => {

        setFormMessage(
            "loginMessage",
            "Password reset is not configured yet. We will add the reset-password page in a later step."
        );

    }
);


// ========================================
// OPEN LOGIN IF URL CONTAINS #LOGIN
// ========================================

if (location.hash === "#login") {
    showView("login");
}

// ========================================
// BASIC PYTHON - SUBTOPICS AND NOTES
// Based on the uploaded UNIT I PDF
// ========================================

const basicPythonTopics = [

    {
        id: "introduction",
        title: "Introduction to Python",
        description: "Learn what Python is and its background.",
        intro: "Python is a high-level, interpreted, general-purpose programming language. It is widely used for developing software applications.",
        sections: [
            {
                heading: "What is Python?",
                text: "Python emphasizes code readability through simple and clear syntax. It allows programmers to write programs using fewer lines of code compared with many other programming languages.",
                bullets: [
                    "High-level programming language.",
                    "Interpreted programming language.",
                    "General-purpose programming language.",
                    "Easy-to-read and simple syntax."
                ]
            },
            {
                heading: "History of Python",
                text: "Python was created by Guido van Rossum and first released in 1991."
            },
            {
                heading: "Why is it called Python?",
                text: "The name Python was inspired by the British comedy series Monty Python's Flying Circus. Guido van Rossum wanted a short, unique, and fun name."
            }
        ]
    },

    {
        id: "interpreter",
        title: "Python Interpreter and Its Working",
        description: "Understand how Python code is executed.",
        intro: "A Python interpreter reads, translates, and executes Python code.",
        sections: [
            {
                heading: "What is a Python Interpreter?",
                text: "The interpreter translates Python source code into bytecode. The Python Virtual Machine (PVM) executes the bytecode to produce the output."
            },
            {
                heading: "Working Process",
                bullets: [
                    "1. The programmer writes code in an editor.",
                    "2. The code is saved as a source file.",
                    "3. The interpreter translates the source code into bytecode.",
                    "4. The Python Virtual Machine (PVM) executes the bytecode.",
                    "5. The running program produces the output."
                ],
                note: "The diagram on page 6 of your PDF illustrates this process, including the use of library modules."
            }
        ]
    },

    {
        id: "syntax",
        title: "Python Syntax",
        description: "Learn the rules for writing Python programs.",
        intro: "Syntax refers to the rules and structure used to write a Python program correctly.",
        sections: [
            {
                heading: "Important Syntax Rules",
                bullets: [
                    "Use proper indentation, typically four spaces.",
                    "Variable names must begin with a letter or underscore (_).",
                    "Python is case-sensitive. Name and name are different.",
                    "Statements generally end with a new line. A semicolon is not required."
                ]
            },
            {
                heading: "Correct Syntax Example",
                code: `name = "Alice"
age = 20

if age >= 18:
    print("Eligible to Vote")`,
                output: "Eligible to Vote"
            },
            {
                heading: "Incorrect Syntax Example",
                code: `if age >= 18
    print("Eligible")`,
                output: "SyntaxError: expected ':'",
                note: "The colon (:) is missing after the if condition."
            }
        ]
    },

    {
        id: "semantics",
        title: "Python Semantics",
        description: "Understand the meaning and logic of Python statements.",
        intro: "Semantics refers to the meaning or behaviour of Python statements.",
        sections: [
            {
                heading: "Definition",
                text: "A program can have correct syntax but still produce an incorrect result if its logic is wrong."
            },
            {
                heading: "Example",
                code: `a = 10
b = 5

print(a + b)`,
                output: "15"
            },
            {
                heading: "Semantic Error Example",
                code: `length = 10
width = 5

area = length + width
print(area)`,
                output: "15",
                note: "The syntax is correct, but the logic is incorrect. The area of a rectangle should use multiplication (length * width), not addition."
            },
            {
                heading: "Corrected Logic",
                code: `length = 10
width = 5

area = length * width
print(area)`,
                output: "50"
            }
        ]
    },

    {
        id: "data-types",
        title: "Python Data Types - Overview",
        description: "Understand the different types of values in Python.",
        intro: "A data type specifies the type of value a variable can store.",
        sections: [
            {
                heading: "Important Data Types",
                bullets: [
                    "Boolean: stores True or False.",
                    "Integer: stores whole numbers.",
                    "Float: stores decimal numbers.",
                    "Complex: stores complex numbers.",
                    "List: ordered and mutable collection.",
                    "Tuple: ordered and immutable collection.",
                    "Set: unordered collection of unique elements.",
                    "Dictionary: stores key-value pairs."
                ]
            },
            {
                heading: "Examples",
                code: `active = True
age = 25
price = 3.14
number = 2 + 3j

marks = [80, 90, 95]
student = ("John", 20)
values = {10, 20, 30}

print(type(age))`,
                output: "<class 'int'>"
            }
        ]
    },

    {
        id: "boolean",
        title: "Boolean Data Type",
        description: "Learn about True and False values.",
        intro: "A Boolean data type stores only two values: True and False.",
        sections: [
            {
                heading: "Example",
                code: `x = True
y = False

print(x)
print(y)`,
                output: `True
False`
            },
            {
                heading: "Boolean Expressions",
                text: "Boolean expressions compare values and produce a True or False result.",
                code: `a = 10
b = 20

print(a < b)
print(a == b)`,
                output: `True
False`
            }
        ]
    },

    {
        id: "numbers",
        title: "Number Data Types",
        description: "Understand integer, float, and complex values.",
        intro: "Python supports three numeric data types: integer, float, and complex.",
        sections: [
            {
                heading: "Integer (int)",
                text: "Integer represents whole numbers.",
                code: `age = 25
print(age)`,
                output: "25"
            },
            {
                heading: "Float (float)",
                text: "Float represents decimal numbers.",
                code: `price = 99.99
print(price)`,
                output: "99.99"
            },
            {
                heading: "Complex (complex)",
                text: "Complex numbers contain a real and an imaginary part.",
                code: `z = 2 + 3j
print(z)`,
                output: "(2+3j)"
            },
            {
                heading: "Type Checking",
                text: "The type() function can be used to identify the data type of a value.",
                code: `a = 100
b = 5.5
c = 2 + 4j

print(type(a))
print(type(b))
print(type(c))`,
                output: `<class 'int'>
<class 'float'>
<class 'complex'>`
            }
        ]
    },

    {
        id: "lists",
        title: "Lists",
        description: "Learn about ordered and mutable collections.",
        intro: "A list is an ordered and mutable collection that allows duplicate elements.",
        sections: [
            {
                heading: "Features of Lists",
                bullets: [
                    "Ordered collection.",
                    "Mutable: elements can be modified.",
                    "Allows duplicate elements.",
                    "Elements can be accessed using indexes."
                ]
            },
            {
                heading: "Creating a List",
                code: `fruits = ["Apple", "Banana", "Mango"]
print(fruits)`,
                output: "['Apple', 'Banana', 'Mango']"
            },
            {
                heading: "Accessing Elements",
                code: `print(fruits[0])`,
                output: "Apple",
                note: "Index 0 represents the first element."
            },
            {
                heading: "Modifying a List",
                code: `fruits[1] = "Orange"
print(fruits)`,
                output: "['Apple', 'Orange', 'Mango']"
            }
        ]
    },

    {
        id: "tuples",
        title: "Tuples",
        description: "Learn about ordered and immutable collections.",
        intro: "A tuple is an ordered but immutable collection.",
        sections: [
            {
                heading: "Features of Tuples",
                bullets: [
                    "Ordered collection.",
                    "Immutable: elements cannot be modified.",
                    "Allows duplicate elements.",
                    "Elements can be accessed using indexes."
                ]
            },
            {
                heading: "Creating a Tuple",
                code: `student = ("John", 20, "CSE")
print(student)`,
                output: "('John', 20, 'CSE')"
            },
            {
                heading: "Accessing Elements",
                code: `print(student[1])`,
                output: "20"
            },
            {
                heading: "Attempting Modification",
                code: `student[1] = 25`,
                output: "TypeError",
                note: "A tuple is immutable, so its elements cannot be changed after creation."
            }
        ]
    },

    {
        id: "sets",
        title: "Sets",
        description: "Understand unordered collections with unique elements.",
        intro: "A set is an unordered collection of unique elements.",
        sections: [
            {
                heading: "Features of Sets",
                bullets: [
                    "Unordered collection.",
                    "Mutable collection.",
                    "Does not allow duplicate values.",
                    "Elements are not accessed using indexes."
                ]
            },
            {
                heading: "Creating a Set",
                code: `numbers = {10, 20, 30, 20}
print(numbers)`,
                output: "{10, 20, 30}",
                note: "Duplicate values are automatically removed. The display order of a set is not guaranteed."
            },
            {
                heading: "Adding an Element",
                code: `numbers.add(40)
print(numbers)`,
                output: "{10, 20, 30, 40}"
            }
        ]
    },

    {
        id: "dictionaries",
        title: "Dictionaries",
        description: "Learn how to store information as key-value pairs.",
        intro: "A dictionary is a built-in Python data type that stores data as key-value pairs.",
        sections: [
            {
                heading: "Features of Dictionaries",
                bullets: [
                    "Stores data in key-value format.",
                    "Mutable: values can be modified.",
                    "Keys must be unique.",
                    "Provides fast data retrieval.",
                    "Created using curly braces { }."
                ]
            },
            {
                heading: "Creating a Dictionary",
                code: `student = {
    "Name": "Seeman",
    "Age": 20,
    "Department": "AI & ML"
}

print(student)`,
                output: "{'Name': 'Seeman', 'Age': 20, 'Department': 'AI & ML'}"
            },
            {
                heading: "Accessing a Value",
                code: `print(student["Name"])`,
                output: "Seeman"
            },
            {
                heading: "Adding a New Item",
                code: `student["College"] = "ABC Engineering College"`,
                note: "A new key-value pair is added to the dictionary."
            },
            {
                heading: "Updating a Value",
                code: `student["Age"] = 21`,
                note: "The value associated with the Age key is changed."
            },
            {
                heading: "Removing an Item",
                code: `del student["Department"]`,
                note: "The del statement removes the specified key-value pair."
            }
        ]
    },

    {
        id: "comprehensions",
        title: "Comprehensions",
        description: "Create collections using concise expressions.",
        intro: "A comprehension provides a concise way to create collections such as lists, dictionaries, and sets.",
        sections: [
            {
                heading: "List Comprehension",
                text: "Syntax: [expression for item in iterable]",
                code: `squares = [x*x for x in range(1, 6)]
print(squares)`,
                output: "[1, 4, 9, 16, 25]"
            },
            {
                heading: "List Comprehension with Condition",
                code: `even = [x for x in range(10) if x % 2 == 0]
print(even)`,
                output: "[0, 2, 4, 6, 8]"
            },
            {
                heading: "Dictionary Comprehension",
                code: `square = {x: x*x for x in range(1, 6)}
print(square)`,
                output: "{1: 1, 2: 4, 3: 9, 4: 16, 5: 25}"
            },
            {
                heading: "Set Comprehension",
                code: `cube = {x*x*x for x in range(1, 6)}
print(cube)`,
                note: "This creates a set containing the cubes of the numbers from 1 to 5."
            },
            {
                heading: "Advantages",
                bullets: [
                    "Requires less code.",
                    "Can improve execution speed.",
                    "Easy to read.",
                    "Improves productivity."
                ]
            }
        ]
    },

    {
        id: "assignments",
        title: "Assignments and Assignment Operators",
        description: "Learn how values are assigned to variables.",
        intro: "Assignment stores a value in a variable using the assignment operator (=).",
        sections: [
            {
                heading: "Simple Assignment",
                code: `x = 10
name = "Python"`
            },
            {
                heading: "Multiple Assignment",
                code: `a, b, c = 10, 20, 30
print(a, b, c)`,
                output: "10 20 30"
            },
            {
                heading: "Assignment Operators",
                bullets: [
                    "= : Assign a value.",
                    "+= : Add and assign.",
                    "-= : Subtract and assign.",
                    "*= : Multiply and assign.",
                    "/= : Divide and assign.",
                    "%= : Modulus and assign."
                ]
            },
            {
                heading: "Example",
                code: `x = 10
x += 5
print(x)`,
                output: "15"
            }
        ]
    },

    {
        id: "expressions",
        title: "Expressions",
        description: "Understand how Python expressions produce results.",
        intro: "An expression is a combination of values, variables, and operators that produces a result.",
        sections: [
            {
                heading: "Arithmetic Expression",
                code: `a = 10
b = 5

print(a + b)`,
                output: "15"
            },
            {
                heading: "Relational Expression",
                code: `print(a > b)`,
                output: "True"
            },
            {
                heading: "Logical Expression",
                code: `print(a > b and b > 2)`,
                output: "True"
            }
        ]
    },

    {
        id: "control-flow",
        title: "Control Flow Statements",
        description: "Learn how Python decides which statements to execute.",
        intro: "Control flow statements determine the order in which program statements are executed.",
        sections: [
            {
                heading: "if Statement",
                code: `age = 20

if age >= 18:
    print("Eligible to Vote")`,
                output: "Eligible to Vote",
                note: "The statement inside the if block runs when the condition is True."
            },
            {
                heading: "if-else Statement",
                code: `num = 15

if num % 2 == 0:
    print("Even")
else:
    print("Odd")`,
                output: "Odd"
            },
            {
                heading: "if-elif-else Statement",
                code: `marks = 82

if marks >= 90:
    print("Grade A")
elif marks >= 75:
    print("Grade B")
else:
    print("Grade C")`,
                output: "Grade B"
            }
        ]
    },

    {
        id: "loops",
        title: "Loops and Loop Control Statements",
        description: "Learn for loops, while loops, break, continue, and pass.",
        intro: "Loops are used to execute a block of statements repeatedly.",
        sections: [
            {
                heading: "for Loop",
                code: `for i in range(1, 6):
    print(i)`,
                output: `1
2
3
4
5`
            },
            {
                heading: "while Loop",
                code: `i = 1

while i <= 5:
    print(i)
    i += 1`,
                output: `1
2
3
4
5`
            },
            {
                heading: "break Statement",
                text: "The break statement stops the loop.",
                code: `for i in range(10):
    if i == 5:
        break
    print(i)`,
                output: `0
1
2
3
4`
            },
            {
                heading: "continue Statement",
                text: "The continue statement skips the current iteration and moves to the next iteration.",
                code: `for i in range(5):
    if i == 2:
        continue
    print(i)`,
                output: `0
1
3
4`
            },
            {
                heading: "pass Statement",
                text: "The pass statement does nothing. It can be used as a placeholder where a statement is required.",
                code: `for i in range(5):
    pass

print(i)`,
                output: "4"
            }
        ]
    },

    {
        id: "functions",
        title: "Functions",
        description: "Learn reusable blocks of code and function arguments.",
        intro: "A function is a reusable block of code that performs a specific task.",
        sections: [
            {
                heading: "Advantages of Functions",
                bullets: [
                    "Code reusability.",
                    "Easy maintenance.",
                    "Reduces repetition.",
                    "Improves readability."
                ]
            },
            {
                heading: "Function Syntax",
                code: `def function_name(parameters):
    statements
    return value`
            },
            {
                heading: "Example",
                code: `def add(a, b):
    return a + b

result = add(10, 20)
print(result)`,
                output: "30"
            },
            {
                heading: "Function with Default Argument",
                text: "A default argument provides a value that is used when no argument is supplied.",
                code: `def greet(name="Seeman"):
    print("Welcome", name)

greet()`,
                output: "Welcome Seeman"
            }
        ]
    },

    {
        id: "lambda",
        title: "Lambda Expressions",
        description: "Learn short anonymous functions in Python.",
        intro: "A lambda expression is an anonymous (unnamed) function used for simple operations. It contains only a single expression.",
        sections: [
            {
                heading: "Syntax",
                code: `lambda arguments: expression`
            },
            {
                heading: "Example 1: Square",
                code: `square = lambda x: x*x
print(square(6))`,
                output: "36"
            },
            {
                heading: "Example 2: Addition",
                code: `add = lambda a, b: a + b
print(add(10, 20))`,
                output: "30"
            },
            {
                heading: "Using Lambda with sorted()",
                code: `students = [("Ram", 85), ("Anu", 92), ("Raj", 78)]

students.sort(key=lambda x: x[1])
print(students)`,
                output: "[('Raj', 78), ('Ram', 85), ('Anu', 92)]",
                note: "Here lambda x: x[1] sorts the list using the second element (marks) of each tuple."
            },
            {
                heading: "Why Use Lambda?",
                bullets: [
                    "Less code.",
                    "No function name is required.",
                    "Useful for short operations.",
                    "Can be used with map(), filter(), sorted(), and reduce()."
                ]
            },
            {
                heading: "Function vs Lambda",
                bullets: [
                    "Function: defined using def; lambda: defined using lambda.",
                    "Function: can contain multiple statements; lambda: contains one expression.",
                    "Function: has a function name; lambda: anonymous.",
                    "Function: suitable for larger reusable tasks; lambda: suitable for short operations."
                ]
            }
        ]
    }

];
// ========================================
// DISPLAY BASIC PYTHON SUBTOPICS
// ========================================

function renderBasicPythonSubtopics() {

    const container = document.getElementById("subtopicsList");

    if (!container) return;

    container.replaceChildren();

    basicPythonTopics.forEach((topic, index) => {

        const card = document.createElement("div");
        card.className = "chapter-card";
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");

        const number = document.createElement("div");
        number.className = "chapter-number";
        number.textContent = String(index + 1).padStart(2, "0");

        const details = document.createElement("div");
        details.className = "chapter-details";

        const title = document.createElement("h2");
        title.textContent = topic.title;

        const description = document.createElement("p");
        description.textContent = topic.description;

        const arrow = document.createElement("span");
        arrow.className = "chapter-arrow";
        arrow.textContent = "→";

        details.append(title, description);
        card.append(number, details, arrow);

        card.addEventListener("click", () => {
            openBasicPythonTopic(topic.id);
        });

        card.addEventListener("keydown", event => {

            if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                openBasicPythonTopic(topic.id);
            }

        });

        container.appendChild(card);

    });

    // Keep the existing teacher materials and quiz features accessible.

    const materialsButton = document.createElement("button");

    materialsButton.type = "button";
    materialsButton.className = "primary-btn";
    materialsButton.textContent = "Open Chapter Materials & Quiz →";
    materialsButton.style.marginTop = "20px";
    materialsButton.addEventListener("click", openChapterMaterials);

    container.appendChild(materialsButton);

}


// ========================================
// DISPLAY NOTES FOR SELECTED SUBTOPIC
// ========================================

function renderSubtopicNotes(topic) {

    document.getElementById("subtopicNotesTitle").textContent =
        topic.title;

    document.getElementById("subtopicNotesIntro").textContent =
        topic.intro;

    const container =
        document.getElementById("subtopicNotesContent");

    container.replaceChildren();

    topic.sections.forEach(section => {

        const sectionBox = document.createElement("section");
        sectionBox.className = "note-section";

        const heading = document.createElement("h2");
        heading.textContent = section.heading;

        sectionBox.appendChild(heading);

        if (section.text) {

            const paragraph = document.createElement("p");
            paragraph.textContent = section.text;
            sectionBox.appendChild(paragraph);

        }

        if (section.bullets) {

            const list = document.createElement("ul");

            section.bullets.forEach(item => {

                const listItem = document.createElement("li");
                listItem.textContent = item;

                list.appendChild(listItem);

            });

            sectionBox.appendChild(list);

        }

        if (section.code) {

            const codeTitle = document.createElement("p");
            codeTitle.className = "code-label";
            codeTitle.textContent = "Example";

            const pre = document.createElement("pre");
            const code = document.createElement("code");

            code.textContent = section.code;

            pre.appendChild(code);

            sectionBox.append(codeTitle, pre);

        }

        if (section.output) {

            const outputTitle = document.createElement("p");
            outputTitle.className = "code-label";
            outputTitle.textContent = "Output";

            const output = document.createElement("pre");
            output.className = "note-output";
            output.textContent = section.output;

            sectionBox.append(outputTitle, output);

        }

        if (section.note) {

            const note = document.createElement("p");
            note.className = "note-tip";
            note.textContent = section.note;

            sectionBox.appendChild(note);

        }

        container.appendChild(sectionBox);

    });

}


// ========================================
// BUILD NOTES CONTEXT FOR THE AI ASSISTANT
// ========================================

function buildSubtopicContext(topic) {

    return [
        "Chapter: Basic Python",
        "Subtopic: " + topic.title,
        topic.intro,

        ...topic.sections.map(section => {

            return [
                section.heading,
                section.text || "",
                section.bullets ? section.bullets.join("\n") : "",
                section.code ? "Example:\n" + section.code : "",
                section.output ? "Output:\n" + section.output : "",
                section.note || ""
            ].filter(Boolean).join("\n");

        })

    ].join("\n\n").slice(0, 12000);

}


// ========================================
// OPEN A SELECTED SUBTOPIC
// ========================================

function openBasicPythonTopic(topicId) {

    const topic = basicPythonTopics.find(item => item.id === topicId);

    if (!topic) {
        console.error("Subtopic not found:", topicId);
        return;
    }

    currentSubtopic = topic;
chatHistory = [];
    document.getElementById("subtopicsPage").classList.add("hidden");

    document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");

    document.getElementById("chatbotPage").classList.remove("hidden");

    document.getElementById("subtopicNotesPanel").classList.remove("hidden");

    renderSubtopicNotes(topic);

    document.getElementById("chatGreeting").textContent =
        `Hi, ${studentProfile.name}!`;

    document.getElementById("chatDescription").textContent =
        `Ask me anything about ${topic.title}. I will help you understand it.`;

    document.getElementById("selectedChapterName").textContent =
        "Basic Python • " + topic.title;

    document.getElementById("chatMessages").innerHTML = "";

    document.getElementById("chatInput").placeholder =
        "Ask a question about " + topic.title + "...";

    history.replaceState(null, "", "#topic-" + topic.id);

}


// ========================================
// GO BACK FROM NOTES AND CHATBOT
// ========================================

function goBackFromChat() {

    document.getElementById("chatbotPage").classList.add("hidden");

    if (currentSubtopic) {

        document.getElementById("subtopicsPage").classList.remove("hidden");

        history.replaceState(null, "", "#subtopics");

    } else {

        goToMaterials();

    }

}
// ========================================
// SUBJECT AND CHAPTER NAVIGATION
// ========================================

function openSubject(subject) {

    if (subject === "python") {

        currentSubject = "Python Programming";
        currentSubtopic = null;

        dashboardView.classList.add("hidden");

        document.getElementById("pythonPage").classList.remove("hidden");

        document.getElementById("subtopicsPage").classList.add("hidden");
        document.getElementById("materialsPage").classList.add("hidden");
        document.getElementById("chatbotPage").classList.add("hidden");

        history.replaceState(null, "", "#python");

    }

}


function goToDashboard() {

    currentSubtopic = null;

    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");
    document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
    document.getElementById("performancePage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");

    dashboardView.classList.remove("hidden");

    history.replaceState(null, "", "#dashboard");

}

// ========================================
// OPEN CHAPTER BASED ON USER ROLE
// ========================================

function openChapter(chapterName) {

    currentChapter = chapterName;
    currentSubtopic = null;

    const isTeacher = studentProfile?.role === "teacher";

    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");

    // STUDENT: Basic Python opens subtopics.

    if (chapterName === "Basic Python" && !isTeacher) {

        renderBasicPythonSubtopics();

        document.getElementById("materialsPage").classList.add("hidden");
        document.getElementById("subtopicsPage").classList.remove("hidden");

        history.replaceState(null, "", "#subtopics");

        return;
    }

    // TEACHER: Basic Python opens materials and PDF upload.
    // Other chapters keep their original materials page.

    openChapterMaterials();

}


// Existing chapter materials and quiz page.
// This keeps the original upload and quiz functionality.

function openChapterMaterials() {

    currentSubtopic = null;

    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");

    document.getElementById("materialsPage").classList.remove("hidden");
    document.getElementById("quizPage").classList.add("hidden");

    document.getElementById("materialsChapterTitle").textContent =
        currentChapter;

    document.getElementById("subtopicNotesPanel").classList.add("hidden");

    const uploadPanel = document.getElementById("teacherUploadPanel");

    uploadPanel.classList.toggle(
        "hidden",
        studentProfile.role !== "teacher"
    );

    const quizPanel = document.getElementById("teacherQuizPanel");

    quizPanel.classList.toggle(
        "hidden",
        studentProfile.role !== "teacher"
    );

    document.getElementById("materialUploadForm").reset();

    setFormMessage("materialUploadMessage", "");

    loadChapterMaterials();

    history.replaceState(null, "", "#materials");

}


// Back to Python chapter list.

function goToSubject() {

    currentSubtopic = null;

    document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");

    document.getElementById("pythonPage").classList.remove("hidden");

    history.replaceState(null, "", "#python");

}


// Open the existing chatbot from the chapter materials page.

function openChapterChat() {

    currentSubtopic = null;

    document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");

    document.getElementById("chatbotPage").classList.remove("hidden");

    document.getElementById("subtopicNotesPanel").classList.add("hidden");

    document.getElementById("chatGreeting").textContent =
        `Hi, ${studentProfile.name}! Welcome to your learning space.`;

    document.getElementById("chatDescription").textContent =
        "I'm your AI study assistant. How can I help you today?";

    document.getElementById("selectedChapterName").textContent =
        currentChapter;

    document.getElementById("chatMessages").innerHTML = "";

    document.getElementById("chatInput").placeholder =
        "Ask your AI study assistant...";

    history.replaceState(null, "", "#chapter");

}


// Back from quiz or materials to the original materials page.

function goToMaterials() {

    currentSubtopic = null;

    document.getElementById("quizPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");
    document.getElementById("subtopicsPage").classList.add("hidden");

    document.getElementById("subtopicNotesPanel").classList.add("hidden");

    document.getElementById("materialsPage").classList.remove("hidden");

    history.replaceState(null, "", "#materials");

}

// ========================================
// PDF.JS: LOAD LIBRARY AND EXTRACT PDF TEXT
// ========================================

let pdfJsModulePromise = null;

async function getPdfJsLibrary() {

    if (!pdfJsModulePromise) {

        pdfJsModulePromise = import(
            "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.min.mjs"
        )
        .then(pdfjsLib => {

            pdfjsLib.GlobalWorkerOptions.workerSrc =
                "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/6.5.438/pdf.worker.min.mjs";

            return pdfjsLib;

        })
        .catch(error => {

            pdfJsModulePromise = null;
            throw error;

        });

    }

    return pdfJsModulePromise;
}


// Extract readable text from a PDF URL.

async function extractPdfTextFromUrl(signedUrl) {

    const pdfjsLib = await getPdfJsLibrary();

    const loadingTask = pdfjsLib.getDocument({
        url: signedUrl
    });

    const pdf = await loadingTask.promise;

    const pageTexts = [];

    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {

        const page = await pdf.getPage(pageNumber);

        const textContent = await page.getTextContent();

        const pageText = textContent.items
            .map(item => typeof item.str === "string" ? item.str : "")
            .filter(Boolean)
            .join(" ");

        pageTexts.push(
            `--- Page ${pageNumber} ---\n${pageText}`
        );

    }

    return {
        text: pageTexts.join("\n\n"),
        pageCount: pdf.numPages
    };

}
// ========================================
// EXTRACT TEXT DIRECTLY FROM UPLOADED PDF
// ========================================

async function extractPdfTextFromFile(file) {

    const pdfjsLib = await getPdfJsLibrary();

    const arrayBuffer = await file.arrayBuffer();

    const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(arrayBuffer)
    });

    const pdf = await loadingTask.promise;

    const pageTexts = [];

    for (
        let pageNumber = 1;
        pageNumber <= pdf.numPages;
        pageNumber++
    ) {

        const page = await pdf.getPage(pageNumber);
        const textContent = await page.getTextContent();

        const pageText = textContent.items
            .map(item =>
                typeof item.str === "string" ? item.str : ""
            )
            .filter(Boolean)
            .join(" ");

        pageTexts.push(
            `--- Page ${pageNumber} ---\n${pageText}`
        );
    }

    return {
        text: pageTexts.join("\n\n"),
        pageCount: pdf.numPages
    };
}

// LOAD CHAPTER PDF MATERIALS
// ========================================

async function loadChapterMaterials() {

    const materialsList = document.getElementById("materialsList");

    materialsList.replaceChildren();

    const loadingMessage = document.createElement("p");
    loadingMessage.textContent = "Loading study materials...";
    materialsList.appendChild(loadingMessage);

    try {

        const { data: materials, error } = await supabaseClient
            .from("chapter_materials")
            .select("id, title, file_path, created_at")
            .eq("subject", currentSubject)
            .eq("chapter", currentChapter)
            .order("created_at", { ascending: false });

        if (error) throw error;

        materialsList.replaceChildren();

        if (!materials || materials.length === 0) {

            const emptyMessage = document.createElement("p");
            emptyMessage.textContent =
                "No study materials uploaded for this chapter yet.";

            materialsList.appendChild(emptyMessage);
            return;
        }

        for (const material of materials) {

            const card = document.createElement("article");
            card.className = "material-card";

            const details = document.createElement("div");

            const title = document.createElement("h3");
            title.textContent = material.title;

            const date = document.createElement("p");
            date.textContent = material.created_at
                ? "Uploaded: " +
                  new Date(material.created_at).toLocaleDateString()
                : "Study material";

            details.appendChild(title);
            details.appendChild(date);

            const { data: signedData, error: signedError } =
                await supabaseClient
                    .storage
                    .from("chapter-materials")
                    .createSignedUrl(material.file_path, 3600);

            card.appendChild(details);

            if (signedError) {

                const unavailable = document.createElement("span");
                unavailable.textContent = "PDF unavailable";
                card.appendChild(unavailable);

            } else {

                const link = document.createElement("a");

                link.href = signedData.signedUrl;
                link.target = "_blank";
                link.rel = "noopener noreferrer";
                link.className = "material-open-link";
                link.textContent = "Open PDF ↗";

                card.appendChild(link);
            }

            materialsList.appendChild(card);
        }

    } catch (error) {

        console.error("Material loading error:", error);

        materialsList.replaceChildren();

        const errorMessage = document.createElement("p");
        errorMessage.textContent =
            "Could not load materials: " + error.message;

        materialsList.appendChild(errorMessage);
    }
}




// ========================================
// TEACHER PDF UPLOAD
// ========================================

document.getElementById("materialUploadForm").addEventListener(
    "submit",
    async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        const title =
            document.getElementById("materialTitle").value.trim();

        const file =
            document.getElementById("materialPdf").files[0];

        if (!currentUser) {

            setFormMessage(
                "materialUploadMessage",
                "Please log in before uploading materials."
            );

            return;
        }

        if (studentProfile.role !== "teacher") {

            setFormMessage(
                "materialUploadMessage",
                "Only the designated teacher account can upload PDFs."
            );

            return;
        }

        if (!file || !title) {

            setFormMessage(
                "materialUploadMessage",
                "Enter a material title and select a PDF file."
            );

            return;
        }

        if (
            !file.name.toLowerCase().endsWith(".pdf") ||
            (file.type && file.type !== "application/pdf")
        ) {

            setFormMessage(
                "materialUploadMessage",
                "Please select a valid PDF file."
            );

            return;
        }

        const maxFileSize = 20 * 1024 * 1024;

        if (file.size > maxFileSize) {

            setFormMessage(
                "materialUploadMessage",
                "PDF size must not exceed 20 MB."
            );

            return;
        }

        const subjectFolder = currentSubject
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

        const chapterFolder = currentChapter
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-");

        const safeFileName = file.name
            .replace(/[^a-zA-Z0-9._-]/g, "_")
            .slice(0, 120);

        const filePath =
            `${currentUser.id}/${subjectFolder}/${chapterFolder}/` +
            `${Date.now()}_${safeFileName}`;

        let fileUploaded = false;
        let recordSaved = false;

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            setFormMessage(
                "materialUploadMessage",
                "Uploading PDF..."
            );

            // Upload the actual PDF to private Supabase Storage.

            const { error: uploadError } =
                await supabaseClient
                    .storage
                    .from("chapter-materials")
                    .upload(filePath, file, {
                        cacheControl: "3600",
                        contentType: "application/pdf",
                        upsert: false
                    });

            if (uploadError) throw uploadError;

            fileUploaded = true;

            // Save the PDF details in chapter_materials.

        const { data: material, error: recordError } =
    await supabaseClient
        .from("chapter_materials")
        .insert({
            subject: currentSubject,
            chapter: currentChapter,
            title: title,
            file_path: filePath,
            uploaded_by: currentUser.id
        })
        .select("id")
        .single();

if (recordError) throw recordError;

recordSaved = true; 
// ========================================
// AUTOMATIC PDF TEXT EXTRACTION
// ========================================

let extractionMessage = "";

try {

    setFormMessage(
        "materialUploadMessage",
        "PDF uploaded. Extracting text..."
    );

    const extracted = await extractPdfTextFromFile(file);

    const { error: updateError } = await supabaseClient
        .from("chapter_materials")
        .update({
            extracted_text: extracted.text,
            processing_status: "pending",
            processing_error: null
        })
        .eq("id", material.id);

    if (updateError) throw updateError;

    console.log(
        "PDF text extracted successfully:",
        extracted.pageCount,
        "pages"
    );

    extractionMessage =
        ` Text extracted from ${extracted.pageCount} pages.`;

} catch (extractionError) {

    console.error("PDF extraction error:", extractionError);

    await supabaseClient
        .from("chapter_materials")
        .update({
            processing_status: "failed",
            processing_error: extractionError.message
        })
        .eq("id", material.id);

    extractionMessage =
        " PDF uploaded, but automatic text extraction failed.";
}
            form.reset();

            setFormMessage(
                "materialUploadMessage",
                "PDF uploaded successfully!" + extractionMessage,
                "success"
            );

            await loadChapterMaterials();

        } catch (error) {

            console.error("PDF upload error:", error);

            // Remove the uploaded file if saving its database
            // record failed, so there is no orphaned PDF.

        if (fileUploaded && !recordSaved) {
    const { error: cleanupError } = await supabaseClient
        .storage
        .from("chapter-materials")
        .remove([filePath]);

    if (cleanupError) {
        console.error("PDF cleanup error:", cleanupError);
    }
}

            setFormMessage(
                "materialUploadMessage",
                "Upload failed: " + error.message
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }
        }
    }
);



// ========================================
// CHATBOT FRONTEND DEMO
// ========================================

function addChatMessage(message, sender) {

    const chatMessages =
        document.getElementById("chatMessages");

    const bubble =
        document.createElement("div");

    bubble.className =
        `chat-bubble ${sender}`;

    bubble.textContent = message;

    chatMessages.appendChild(bubble);

}


// ========================================
// PYTHON UNIT 1 IMPORTANT QUESTIONS
// ========================================

const pythonQuestions = [
    {
        question: "What is a Python Interpreter?",
        answer: "A Python Interpreter is a program that executes Python code. It converts source code into bytecode, which is executed by the Python Virtual Machine (PVM)."
    },

    {
        question: "Explain Python Data Types.",
        answer: "Python data types include Integer (10), Float (10.5), Boolean (True/False), Complex (2+3j), List, Tuple, Set and Dictionary. They define the type of value stored in a variable."
    },

    {
        question: "Differentiate List, Tuple and Set.",
        answer: "List: Ordered, mutable and allows duplicates. Example: [1, 2, 3].\n\nTuple: Ordered, immutable and allows duplicates. Example: (1, 2, 3).\n\nSet: Unordered, mutable and does not allow duplicates. Example: {1, 2, 3}."
    },

    {
        question: "Explain Control Flow Statements.",
        answer: "Control flow statements control the execution of a program. Conditional statements include if, if-else and if-elif-else. Loops include for and while. break, continue and pass are also used to control execution."
    },

    {
        question: "Explain Functions and Lambda Expressions.",
        answer: "A function is a reusable block of code defined using def. A lambda is an anonymous function written in a single expression.\n\nExample:\n\n def add(a, b):\n     return a + b\n\n square = lambda x: x * x"
    }
];

function showPythonAnswer(index) {

    const selectedQuestion = pythonQuestions[index];

    document.getElementById("pythonQuestionList").classList.add("hidden");

    document.getElementById("pythonAnswerTitle").textContent =
        selectedQuestion.question;

    document.getElementById("pythonAnswerText").textContent =
        selectedQuestion.answer;

    document.getElementById("pythonAnswerBox").classList.remove("hidden");
}

function backToPythonQuestions() {

    document.getElementById("pythonAnswerBox").classList.add("hidden");

    document.getElementById("pythonQuestionList").classList.remove("hidden");
}
// ========================================
// HANDLE CHAT FORM - GEMINI AI
// ========================================


// ========================================
// HANDLE CHAT FORM - IMPROVED GEMINI AI
// ========================================

// ========================================
// HANDLE CHAT FORM - IMPROVED GEMINI AI
// WITH SUBTOPIC CONTEXT
// ========================================

document.getElementById("chatForm").addEventListener(
    "submit",
    async function(event) {

        event.preventDefault();

        const input = document.getElementById("chatInput");
        const message = input.value.trim();

        if (!message) return;

        const sendButton = event.currentTarget.querySelector(
            'button[type="submit"]'
        );

        addChatMessage(message, "user");

        input.value = "";

        if (sendButton) {
            sendButton.disabled = true;
        }

        addChatMessage("Thinking...", "bot");

        const chatMessages =
            document.getElementById("chatMessages");

        const thinkingMessage =
            chatMessages.lastElementChild;

        try {

            // Prepare the selected subtopic notes for Gemini.

            const topicContext = currentSubtopic
                ? buildSubtopicContext(currentSubtopic)
                : "";

            // Send all learning context to Supabase.

            const { data, error } =
                await supabaseClient.functions.invoke(
                    "hyper-service",
                    {
                        body: {

                            message: message,

                            subject: currentSubject,

                            chapter: currentChapter,

                            subtopic: currentSubtopic
                                ? currentSubtopic.title
                                : "",

                            subtopicContext: topicContext,

                            history: chatHistory

                        }
                    }
                );

            if (error) throw error;

            if (!data || data.error) {
                throw new Error(
                    data?.error || "No response received."
                );
            }

            const answer = data.answer;

            if (!answer || !answer.trim()) {
                throw new Error(
                    "The AI returned an empty response."
                );
            }

            // Display Gemini's answer.

            thinkingMessage.textContent = answer;

            // Save conversation history.

            chatHistory.push(
                {
                    role: "user",
                    text: message
                },
                {
                    role: "model",
                    text: answer
                }
            );

            // Keep only the latest 10 messages.

            chatHistory = chatHistory.slice(-10);

        } catch (error) {

            console.error("Gemini chatbot error:", error);

            thinkingMessage.textContent =
                "Sorry, something went wrong: " + error.message;

        } finally {

            if (sendButton) {
                sendButton.disabled = false;
            }

            input.focus();

        }

    }
);




// ========================================
// SUGGESTION BUTTONS
// ========================================

function sendSuggestion(message) {

    document.getElementById("chatInput").value = message;

    document.getElementById("chatForm").requestSubmit();

}


// ========================================
// SUPABASE CONNECTION STATUS
// AND SESSION RESTORATION
// ========================================

async function initializeSupabaseApp() {

    const statusElement =
        document.getElementById("supabaseStatus");

    try {

        if (!window.supabase) {

            throw new Error(
                "Supabase library not loaded. Check the Supabase script tag in index.html."
            );

        }

        const { data, error } =
            await supabaseClient.auth.getSession();

        if (error) throw error;

        if (statusElement) {

            statusElement.textContent =
                "✓ Supabase Auth is connected";

            statusElement.className =
                "supabase-status connected";

        }

        // Restore the student's session after page refresh.

        if (data.session && data.session.user) {

            try {

                await loadStudentProfile(data.session.user);

                showDashboard();

            } catch (profileError) {

                console.error(
                    "Could not restore student profile:",
                    profileError
                );

                showView("login");

                setFormMessage(
                    "loginMessage",
                    profileError.message
                );

            }

        } else if (location.hash === "#login") {

            showView("login");

        }

    } catch (error) {

        if (statusElement) {

            statusElement.textContent =
                "✕ Supabase error: " + error.message;

            statusElement.className =
                "supabase-status error";

        }

        console.error(
            "Supabase initialization error:",
            error
        );

    }

}


// ========================================
// START APPLICATION
// ========================================

initializeSupabaseApp();

// ==========================================
// TEACHER: BUILD 20-QUESTION QUIZ
// ==========================================

function buildTeacherQuestionFields() {

    const container =
        document.getElementById("teacherQuestionFields");

    if (!container) return;

    container.replaceChildren();

    for (let i = 1; i <= 20; i++) {

        const card = document.createElement("fieldset");
        card.className = "quiz-question-card";

        const heading = document.createElement("legend");
        heading.textContent = `Question ${i}`;

        card.appendChild(heading);

        // Question text

        const questionLabel = document.createElement("label");
        questionLabel.textContent = "Question";

        const questionInput = document.createElement("textarea");
        questionInput.name = `q${i}_question`;
        questionInput.placeholder = "Enter your question...";
        questionInput.required = true;
        questionInput.maxLength = 500;

        questionLabel.appendChild(questionInput);
        card.appendChild(questionLabel);

        // Four answer options

        for (const letter of ["A", "B", "C", "D"]) {

            const optionLabel = document.createElement("label");

            optionLabel.textContent = `Option ${letter}`;

            const optionInput = document.createElement("input");

            optionInput.type = "text";
            optionInput.name = `q${i}_option_${letter}`;
            optionInput.placeholder = `Enter option ${letter}`;
            optionInput.required = true;
            optionInput.maxLength = 250;

            optionLabel.appendChild(optionInput);
            card.appendChild(optionLabel);
        }

        // Correct answer selection

        const answerLabel = document.createElement("label");
        answerLabel.textContent = "Correct answer";

        const answerSelect = document.createElement("select");
        answerSelect.name = `q${i}_answer`;
        answerSelect.required = true;

        const placeholder = document.createElement("option");
        placeholder.value = "";
        placeholder.textContent = "Select correct answer";

        answerSelect.appendChild(placeholder);

        for (const letter of ["A", "B", "C", "D"]) {

            const option = document.createElement("option");

            option.value = letter;
            option.textContent = `Option ${letter}`;

            answerSelect.appendChild(option);
        }

        answerLabel.appendChild(answerSelect);
        card.appendChild(answerLabel);

        container.appendChild(card);
    }
}


// Generate all 20 fields when the page loads.

buildTeacherQuestionFields();

// ==========================================
// STUDENT QUIZ: START AND LOAD QUESTIONS
// ==========================================

async function startChapterQuiz() {

    if (!currentUser) {

        alert("Please log in to take the quiz.");

        return;
    }

    const materialsPage =
        document.getElementById("materialsPage");

    const quizPage =
        document.getElementById("quizPage");

    materialsPage.classList.add("hidden");

    quizPage.classList.remove("hidden");

    const form =
        document.getElementById("studentQuizForm");

    const questionContainer =
        document.getElementById("studentQuizQuestions");

    const resultPanel =
        document.getElementById("quizResultPanel");

    form.classList.add("hidden");
    resultPanel.classList.add("hidden");

    form.reset();
    questionContainer.replaceChildren();

    activeQuiz = null;

    setFormMessage(
        "studentQuizMessage",
        "Loading your chapter quiz..."
    );

    document.getElementById("studentQuizTitle").textContent =
        `${currentChapter} Quiz`;

    history.replaceState(null, "", "#quiz");

    try {

        const { data, error } = await supabaseClient.rpc(
            "get_active_chapter_quiz",
            {
                p_subject: currentSubject,
                p_chapter: currentChapter
            }
        );

        if (error) throw error;

        if (!data || !data.quiz_id) {

            setFormMessage(
                "studentQuizMessage",
                "No active quiz is available for this chapter yet."
            );

            return;
        }

        if (!Array.isArray(data.questions) ||
            data.questions.length !== 20) {

            throw new Error(
                "The quiz must contain exactly 20 valid questions."
            );
        }

        activeQuiz = data;

        // Build question cards without exposing correct answers.

        renderStudentQuiz(data.questions);

        setFormMessage("studentQuizMessage", "");

        form.classList.remove("hidden");

    } catch (error) {

        console.error("Quiz loading error:", error);

        setFormMessage(
            "studentQuizMessage",
            "Could not load quiz: " + error.message
        );

    }

}


// ==========================================
// DISPLAY STUDENT QUESTIONS
// ==========================================

function renderStudentQuiz(questions) {

    const container =
        document.getElementById("studentQuizQuestions");

    container.replaceChildren();

    questions.forEach((question, index) => {

        const fieldset = document.createElement("fieldset");

        fieldset.className = "student-question-card";

        const legend = document.createElement("legend");

        legend.textContent =
            `${index + 1}. ${question.question}`;

        fieldset.appendChild(legend);

        for (const letter of ["A", "B", "C", "D"]) {

            const label = document.createElement("label");

            label.className = "student-quiz-option";

            const input = document.createElement("input");

            input.type = "radio";

            input.name = `question_${index + 1}`;

            input.value = letter;

            input.required = true;

            const optionText = document.createElement("span");

            optionText.textContent =
                `${letter}. ${question.options[letter]}`;

            label.appendChild(input);

            label.appendChild(optionText);

            fieldset.appendChild(label);

        }

        container.appendChild(fieldset);

    });

}


// ==========================================
// SUBMIT STUDENT QUIZ
// ==========================================

document.getElementById("studentQuizForm")
    .addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            document.getElementById("submitStudentQuiz");

        if (!activeQuiz || !currentUser) {

            setFormMessage(
                "studentQuizMessage",
                "Quiz session expired. Please load the quiz again."
            );

            return;
        }

        if (!form.reportValidity()) {

            setFormMessage(
                "studentQuizMessage",
                "Please answer all 20 questions before submitting."
            );

            return;
        }

        const answers = {};

        // Collect selected options.

        for (let i = 1; i <= 20; i++) {

            const selected =
                form.querySelector(
                    `input[name="question_${i}"]:checked`
                );

            if (!selected) {

                setFormMessage(
                    "studentQuizMessage",
                    `Please answer question ${i}.`
                );

                return;
            }

            answers[String(i)] = selected.value;

        }

        try {

            submitButton.disabled = true;

            setFormMessage(
                "studentQuizMessage",
                "Submitting your answers and calculating your score..."
            );

            const { data, error } = await supabaseClient.rpc(
                "submit_chapter_quiz",
                {
                    p_quiz_id: activeQuiz.quiz_id,
                    p_answers: answers
                }
            );

            if (error) throw error;

            if (!data || typeof data.correct_answers !== "number") {

                throw new Error(
                    "The quiz result could not be received."
                );
            }

            // Hide questions after submission.

            form.classList.add("hidden");

            displayQuizResult(data);

            activeQuiz = null;

        } catch (error) {

            console.error("Quiz submission error:", error);

            setFormMessage(
                "studentQuizMessage",
                "Submission failed: " + error.message
            );

            submitButton.disabled = false;

        }

    });


// ==========================================
// DISPLAY QUIZ RESULTS
// ==========================================

function displayQuizResult(result) {

    const resultPanel =
        document.getElementById("quizResultPanel");

    const score =
        document.getElementById("quizResultScore");

    const percentage =
        document.getElementById("quizResultPercentage");

    const message =
        document.getElementById("quizResultMessage");

    const marks = result.correct_answers;

    const percent = Number(result.percentage);

    score.textContent = `${marks} / 20 Marks`;

    percentage.textContent = `${percent}%`;

    if (percent >= 80) {

        message.textContent =
            "Excellent work! Keep learning.";

    } else if (percent >= 60) {

        message.textContent =
            "Good effort! Keep practising.";

    } else {

        message.textContent =
            "Review your chapter materials and keep practising.";

    }

    resultPanel.classList.remove("hidden");

    setFormMessage("studentQuizMessage", "");

    resultPanel.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


// ==========================================
// SHOW / HIDE TEACHER QUIZ BUILDER
// ==========================================

document.getElementById("showQuizBuilderBtn")
    .addEventListener("click", () => {

        const form =
            document.getElementById("teacherQuizForm");

        form.classList.toggle("hidden");

    });


// ==========================================
// SAVE CHAPTER QUIZ TO SUPABASE
// ==========================================

document.getElementById("teacherQuizForm")
    .addEventListener("submit", async event => {

        event.preventDefault();

        const form = event.currentTarget;

        const submitButton =
            form.querySelector('button[type="submit"]');

        if (!currentUser || studentProfile.role !== "teacher") {

            setFormMessage(
                "teacherQuizMessage",
                "Only the teacher can create a quiz."
            );

            return;
        }

        const questions = [];
        const answerKey = {};

        // Collect all 20 questions and answers.

        for (let i = 1; i <= 20; i++) {

            questions.push({

                number: i,

                question:
                    form.elements[`q${i}_question`].value.trim(),

                options: {

                    A: form.elements[`q${i}_option_A`].value.trim(),

                    B: form.elements[`q${i}_option_B`].value.trim(),

                    C: form.elements[`q${i}_option_C`].value.trim(),

                    D: form.elements[`q${i}_option_D`].value.trim()

                }

            });

            answerKey[String(i)] =
                form.elements[`q${i}_answer`].value;
        }

        try {

            if (submitButton) {
                submitButton.disabled = true;
            }

            setFormMessage(
                "teacherQuizMessage",
                "Saving quiz..."
            );

            const { data, error } = await supabaseClient.rpc(
                "create_chapter_quiz",
                {
                    p_subject: currentSubject,
                    p_chapter: currentChapter,
                    p_questions: questions,
                    p_answer_key: answerKey
                }
            );

            if (error) throw error;

            setFormMessage(
                "teacherQuizMessage",
                "Your 20-question quiz was saved successfully!",
                "success"
            );

            form.reset();

            console.log("Created quiz ID:", data);

        } catch (error) {

            console.error("Quiz creation error:", error);

            setFormMessage(
                "teacherQuizMessage",
                "Quiz creation failed: " + error.message
            );

        } finally {

            if (submitButton) {
                submitButton.disabled = false;
            }

        }

    });

// ==========================================
// STUDENT PERFORMANCE DASHBOARD
// ==========================================

function openPerformancePage() {

    if (!currentUser) {
        alert("Please log in to view your performance.");
        return;
    }

    document.getElementById("dashboardView").classList.add("hidden");
    document.getElementById("pythonPage").classList.add("hidden");
    document.getElementById("materialsPage").classList.add("hidden");
    document.getElementById("quizPage").classList.add("hidden");
    document.getElementById("chatbotPage").classList.add("hidden");

    document.getElementById("performancePage")
        .classList.remove("hidden");

    dashboardActive = true;

    history.replaceState(null, "", "#performance");

    loadStudentPerformance();

}


// ==========================================
// LOAD INDIVIDUAL STUDENT RESULTS
// ==========================================

async function loadStudentPerformance() {

    const chapterContainer =
        document.getElementById("chapterPerformanceList");

    const historyContainer =
        document.getElementById("attemptHistoryList");

    chapterContainer.textContent = "Loading...";
    historyContainer.textContent = "Loading...";

    try {

        // RLS automatically restricts this query
        // to the currently logged-in student's results.

        const { data: attempts, error } = await supabaseClient
            .from("quiz_attempts")
            .select(`
                id,
                subject,
                chapter,
                total_questions,
                correct_answers,
                marks_obtained,
                percentage,
                completed_at
            `)
            .order("completed_at", {
                ascending: false
            });

        if (error) throw error;

        const results = attempts || [];

        if (results.length === 0) {

            document.getElementById("performanceLatest").textContent = "0%";
            document.getElementById("performanceBest").textContent = "0%";
            document.getElementById("performanceAttempts").textContent = "0";

            chapterContainer.textContent =
                "You have not completed any quizzes yet.";

            historyContainer.textContent =
                "Your quiz history will appear here after your first submission.";

            return;
        }

        // Calculate overall performance.

        const percentages = results.map(
            item => Number(item.percentage)
        );

        const latestPercentage = percentages[0];

        const highestPercentage = Math.max(...percentages);

        document.getElementById("performanceLatest")
            .textContent = `${latestPercentage.toFixed(2)}%`;

        document.getElementById("performanceBest")
            .textContent = `${highestPercentage.toFixed(2)}%`;

        document.getElementById("performanceAttempts")
            .textContent = results.length;


        // ======================================
        // CHAPTER-WISE PERFORMANCE
        // ======================================

        const chapterGroups = {};

        results.forEach(item => {

            const key = `${item.subject}|||${item.chapter}`;

            if (!chapterGroups[key]) {

                chapterGroups[key] = {
                    subject: item.subject,
                    chapter: item.chapter,
                    attempts: [],
                    latest: Number(item.percentage),
                    highest: Number(item.percentage)
                };

            }

            const group = chapterGroups[key];

            group.attempts.push(item);

            group.highest = Math.max(
                group.highest,
                Number(item.percentage)
            );

        });


        chapterContainer.replaceChildren();

        Object.values(chapterGroups).forEach(group => {

            const card = document.createElement("div");

            card.className = "chapter-performance-card";

            const title = document.createElement("h3");

            title.textContent = group.chapter;

            const subject = document.createElement("p");

            subject.textContent = group.subject;

            const latest = document.createElement("p");

            latest.textContent =
                `Latest Score: ${group.latest.toFixed(2)}%`;

            const highest = document.createElement("p");

            highest.textContent =
                `Highest Score: ${group.highest.toFixed(2)}%`;

            const count = document.createElement("p");

            count.textContent =
                `Total Attempts: ${group.attempts.length}`;

            const progress = document.createElement("progress");

            progress.max = 100;
            progress.value = group.latest;

            card.append(
                title,
                subject,
                latest,
                highest,
                count,
                progress
            );

            chapterContainer.appendChild(card);

        });


        // ======================================
        // QUIZ ATTEMPT HISTORY
        // ======================================

        historyContainer.replaceChildren();

        results.forEach((item, index) => {

            const card = document.createElement("div");

            card.className = "attempt-history-card";

            const heading = document.createElement("h3");

            heading.textContent =
                `${index + 1}. ${item.chapter}`;

            const marks = document.createElement("p");

            marks.textContent =
                `Marks: ${item.marks_obtained} / ${item.total_questions}`;

            const percentage = document.createElement("p");

            percentage.textContent =
                `Percentage: ${Number(item.percentage).toFixed(2)}%`;

            const date = document.createElement("p");

            date.textContent = item.completed_at
                ? `Completed: ${new Date(item.completed_at).toLocaleString()}`
                : "Completion date unavailable";

            card.append(
                heading,
                marks,
                percentage,
                date
            );

            historyContainer.appendChild(card);

        });

    } catch (error) {

        console.error("Performance loading error:", error);

        chapterContainer.textContent =
            "Could not load chapter performance: " + error.message;

        historyContainer.textContent =
            "Could not load quiz history.";

    }

}
