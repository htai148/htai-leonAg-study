window.BUILTIN_SUBJECTS = (window.BUILTIN_SUBJECTS || []).concat([
  {
    id: "pds301m",
    code: "PDS301m",
    name: "Python for Applied Data Science",
    semester: "Kỳ 3–5",
    description: "2 bộ đề luyện tập trọng tâm PDS301m (60 câu A/B/C/D kèm giải thích tiếng Việt): Python Core, File/JSON, NumPy, Pandas, Data Cleaning & Visualization. Bạn có thể Import thêm đề FE vào môn này bất cứ lúc nào.",
    color: "#5c949c",
    uniqueCount: 60,
    exams: [
      {
        id: "pds301m-set-01",
        title: "Đề 01: Python Core, Data Structures, File I/O & OOP (30 câu)",
        description: "Ôn trọng tâm cú pháp Python, List/Tuple/Dict/Set, Slicing, Comprehension, Lambda, Exception, Regex, File/JSON và OOP.",
        durationMinutes: 45,
        questions: [
          {
            id: "pds-01-q01",
            prompt: "What is the output of the following Python code?\n\ns = 'FPTUniversity'\nprint(s[3:7])",
            options: [
              { id: "A", text: "Univ" },
              { id: "B", text: "TUni" },
              { id: "C", text: "Unive" },
              { id: "D", text: "nive" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. Slicing `s[3:7]` lấy từ chỉ số 3 (`'U'`) đến chỉ số 6 (`'v'`), không bao gồm chỉ số 7, nên kết quả là `'Univ'`."
          },
          {
            id: "pds-01-q02",
            prompt: "Which of the following data types in Python is IMMUTABLE (không thể thay đổi phần tử sau khi tạo)?",
            options: [
              { id: "A", text: "list" },
              { id: "B", text: "dict" },
              { id: "C", text: "set" },
              { id: "D", text: "tuple" }
            ],
            correctOptionIds: ["D"],
            explanation: "**Đáp án đúng: D**. `tuple` (cùng với `str`, `int`, `float`, `frozenset`) là kiểu dữ liệu bất biến (immutable). `list`, `dict`, `set` là mutable."
          },
          {
            id: "pds-01-q03",
            prompt: "What is the output of:\n\na = [1, 2, 3]\nb = a\nb.append(4)\nprint(len(a))",
            options: [
              { id: "A", text: "3" },
              { id: "B", text: "4" },
              { id: "C", text: "TypeError" },
              { id: "D", text: "None" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Phép gán `b = a` chỉ sao chép tham chiếu đến cùng một đối tượng `list` trong bộ nhớ. Khi `b.append(4)`, `a` cũng có 4 phần tử."
          },
          {
            id: "pds-01-q04",
            prompt: "What does `set([1, 2, 2, 3, 3, 3])` return?",
            options: [
              { id: "A", text: "[1, 2, 3]" },
              { id: "B", text: "{1, 2, 3}" },
              { id: "C", text: "(1, 2, 3)" },
              { id: "D", text: "{1: 1, 2: 2, 3: 3}" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `set` tự động loại bỏ các phần tử trùng lặp và trả về tập hợp `{1, 2, 3}`."
          },
          {
            id: "pds-01-q05",
            prompt: "What is the result of `[x**2 for x in range(4) if x % 2 == 1]`?",
            options: [
              { id: "A", text: "[0, 4]" },
              { id: "B", text: "[1, 9]" },
              { id: "C", text: "[1, 4, 9]" },
              { id: "D", text: "[1, 3]" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `range(4)` tạo `0, 1, 2, 3`. Lọc số lẻ (`x % 2 == 1`) được `1` và `3`, bình phương lên thành `[1, 9]`."
          },
          {
            id: "pds-01-q06",
            prompt: "Which method safely retrieves a value from a dictionary `d` without raising a `KeyError` if the key does not exist?",
            options: [
              { id: "A", text: "d[key]" },
              { id: "B", text: "d.find(key)" },
              { id: "C", text: "d.get(key, default)" },
              { id: "D", text: "d.fetch(key)" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. `d.get(key, default)` trả về giá trị mặc định (hoặc `None`) nếu khóa không tồn tại thay vì ném lỗi `KeyError`."
          },
          {
            id: "pds-01-q07",
            prompt: "What is the output of `print(7 // 2, 7 / 2)` in Python 3?",
            options: [
              { id: "A", text: "3 3.5" },
              { id: "B", text: "3.5 3.5" },
              { id: "C", text: "3 3" },
              { id: "D", text: "4 3.5" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `//` là chia lấy phần nguyên (floor division -> `3`), còn `/` là chia số thực (true division -> `3.5`)."
          },
          {
            id: "pds-01-q08",
            prompt: "What is the output of:\n\ndef f(x, y=2):\n    return x * y\nprint(f(3), f(3, 4))",
            options: [
              { id: "A", text: "6 12" },
              { id: "B", text: "3 12" },
              { id: "C", text: "6 6" },
              { id: "D", text: "TypeError" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. Khi gọi `f(3)`, tham số mặc định `y=2` được dùng -> `3 * 2 = 6`. Khi gọi `f(3, 4)`, `y=4` -> `12`."
          },
          {
            id: "pds-01-q09",
            prompt: "Which statement correctly opens a file `data.txt` for reading and ensures it is automatically closed afterward?",
            options: [
              { id: "A", text: "f = open('data.txt', 'r')" },
              { id: "B", text: "with open('data.txt', 'r') as f:" },
              { id: "C", text: "open('data.txt').auto_close()" },
              { id: "D", text: "using open('data.txt', 'r') as f:" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Context manager `with open(...) as f:` đảm bảo đóng file tự động ngay cả khi có ngoại lệ xảy ra."
          },
          {
            id: "pds-01-q10",
            prompt: "What does `json.loads(text)` do in Python's `json` module?",
            options: [
              { id: "A", text: "Converts a Python dict to a JSON string" },
              { id: "B", text: "Parses a JSON-formatted string into a Python object" },
              { id: "C", text: "Reads a JSON file directly from a file handle" },
              { id: "D", text: "Writes a Python object to a JSON file" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `json.loads()` (load string) chuyển chuỗi JSON thành đối tượng Python (`dict`/`list`). `json.load()` dùng cho file object, còn `dumps`/`dump` để xuất JSON."
          },
          {
            id: "pds-01-q11",
            prompt: "What is the output of `list(map(lambda x: x + 1, [1, 2, 3]))`?",
            options: [
              { id: "A", text: "[1, 2, 3]" },
              { id: "B", text: "[2, 3, 4]" },
              { id: "C", text: "(2, 3, 4)" },
              { id: "D", text: "6" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `map()` áp dụng hàm `lambda x: x + 1` lên từng phần tử của list `[1, 2, 3]`, tạo ra `[2, 3, 4]`."
          },
          {
            id: "pds-01-q12",
            prompt: "In a `try / except / else / finally` block in Python, when does the `finally` block execute?",
            options: [
              { id: "A", text: "Only when an exception occurs" },
              { id: "B", text: "Only when no exception occurs" },
              { id: "C", text: "Always, whether an exception occurs or not" },
              { id: "D", text: "Only when `except` is omitted" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. Khối `finally` luôn được thực thi bất kể có lỗi hay không (thường dùng để giải phóng tài nguyên/đóng kết nối)."
          },
          {
            id: "pds-01-q13",
            prompt: "What is the output of:\n\ns = 'a,b,c'\nprint('-'.join(s.split(',')))",
            options: [
              { id: "A", text: "a-b-c" },
              { id: "B", text: "['a', '-', 'b', '-', 'c']" },
              { id: "C", text: "a,b,c-" },
              { id: "D", text: "-a-b-c-" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `s.split(',')` tách thành `['a', 'b', 'c']`, sau đó `'-'.join(...)` nối lại bằng dấu gạch ngang thành `'a-b-c'`."
          },
          {
            id: "pds-01-q14",
            prompt: "In Python's `re` module, what does `re.findall(r'\\d+', 'Item 12 costs 450 VND')` return?",
            options: [
              { id: "A", text: "['1', '2', '4', '5', '0']" },
              { id: "B", text: "['12', '450']" },
              { id: "C", text: "[12, 450]" },
              { id: "D", text: "'12'" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `\\d+` khớp một hoặc nhiều chữ số liên tiếp, và `re.findall` luôn trả về danh sách các chuỗi khớp: `['12', '450']`."
          },
          {
            id: "pds-01-q15",
            prompt: "What is the difference between `list.append([4, 5])` and `list.extend([4, 5])` on `a = [1, 2, 3]`?",
            options: [
              { id: "A", text: "Both produce [1, 2, 3, 4, 5]" },
              { id: "B", text: "append produces [1, 2, 3, [4, 5]]; extend produces [1, 2, 3, 4, 5]" },
              { id: "C", text: "append produces [1, 2, 3, 4, 5]; extend produces [1, 2, 3, [4, 5]]" },
              { id: "D", text: "extend returns a new list without modifying `a`" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `append()` thêm nguyên đối tượng làm 1 phần tử duy nhất (`[1, 2, 3, [4, 5]]`), còn `extend()` nối từng phần tử của iterable vào cuối list."
          },
          {
            id: "pds-01-q16",
            prompt: "What does `*args` in a Python function definition allow?",
            options: [
              { id: "A", text: "Passing a variable number of keyword arguments as a dict" },
              { id: "B", text: "Passing a variable number of positional arguments as a tuple" },
              { id: "C", text: "Multiplying all arguments together automatically" },
              { id: "D", text: "Making all arguments optional with default None" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `*args` gom số lượng tham số vị trí (positional arguments) bất kỳ thành một `tuple`, còn `**kwargs` gom tham số có tên (keyword) thành `dict`."
          },
          {
            id: "pds-01-q17",
            prompt: "What is the output of `bool([])`, `bool('')`, `bool(0)`, `bool([0])`?",
            options: [
              { id: "A", text: "False False False False" },
              { id: "B", text: "False False False True" },
              { id: "C", text: "True False False True" },
              { id: "D", text: "False True False True" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. List rỗng `[]`, chuỗi rỗng `''`, và số `0` đều là falsy (`False`). Nhưng `[0]` là một list không rỗng (có 1 phần tử), nên `bool([0])` là `True`."
          },
          {
            id: "pds-01-q18",
            prompt: "In Python OOP, what is the purpose of `__init__(self, ...)`?",
            options: [
              { id: "A", text: "To destroy an object when it is no longer needed" },
              { id: "B", text: "To initialize attributes of a newly created object instance" },
              { id: "C", text: "To convert an object to a readable string" },
              { id: "D", text: "To define a static method on the class" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `__init__` là phương thức khởi tạo (initializer/constructor) được gọi tự động khi tạo một instance mới của class."
          },
          {
            id: "pds-01-q19",
            prompt: "What does `zip(['a', 'b'], [1, 2, 3])` yield when converted to a `list`?",
            options: [
              { id: "A", text: "[('a', 1), ('b', 2)]" },
              { id: "B", text: "[('a', 1), ('b', 2), (None, 3)]" },
              { id: "C", text: "{'a': 1, 'b': 2}" },
              { id: "D", text: "ValueError" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `zip()` ghép cặp phần tử theo thứ tự và dừng lại ở độ dài của iterable ngắn nhất -> `[('a', 1), ('b', 2)]`."
          },
          {
            id: "pds-01-q20",
            prompt: "What is the output of:\n\nx = [10, 20, 30, 40]\nprint(x[::-1])",
            options: [
              { id: "A", text: "[40, 30, 20, 10]" },
              { id: "B", text: "[10, 20, 30]" },
              { id: "C", text: "[40]" },
              { id: "D", text: "IndexError" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. Slicing với bước nhảy `-1` (`[::-1]`) tạo ra một bản sao đảo ngược của list."
          },
          {
            id: "pds-01-q21",
            prompt: "Which Python built-in function returns both the index and the value when iterating over a list?",
            options: [
              { id: "A", text: "range()" },
              { id: "B", text: "zip()" },
              { id: "C", text: "enumerate()" },
              { id: "D", text: "items()" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. `enumerate(lst)` trả về các cặp `(index, value)` khi duyệt qua iterable."
          },
          {
            id: "pds-01-q22",
            prompt: "What is the difference between `is` and `==` in Python?",
            options: [
              { id: "A", text: "`is` compares values; `==` compares memory addresses" },
              { id: "B", text: "`is` checks object identity (same memory object); `==` checks value equality" },
              { id: "C", text: "They are completely identical" },
              { id: "D", text: "`is` only works on integers" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `==` so sánh giá trị có bằng nhau không, còn `is` kiểm tra hai biến có cùng trỏ tới một đối tượng duy nhất trong bộ nhớ hay không (ví dụ luôn dùng `x is None`)."
          },
          {
            id: "pds-01-q23",
            prompt: "What is the output of:\n\nd = {'a': 1, 'b': 2}\nprint(list(d.keys()))",
            options: [
              { id: "A", text: "[1, 2]" },
              { id: "B", text: "['a', 'b']" },
              { id: "C", text: "[('a', 1), ('b', 2)]" },
              { id: "D", text: "{'a', 'b'}" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `d.keys()` trả về view các khóa của dictionary, chuyển sang `list` sẽ được `['a', 'b']`."
          },
          {
            id: "pds-01-q24",
            prompt: "Which file mode opens a file for APPENDING data at the end without erasing existing content?",
            options: [
              { id: "A", text: "'w'" },
              { id: "B", text: "'r'" },
              { id: "C", text: "'a'" },
              { id: "D", text: "'x'" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. Mode `'a'` (append) ghi nối vào cuối file. Mode `'w'` sẽ xóa sạch nội dung cũ của file."
          },
          {
            id: "pds-01-q25",
            prompt: "What is the output of `sorted(['banana', 'pie', 'apple'], key=len)`?",
            options: [
              { id: "A", text: "['apple', 'banana', 'pie']" },
              { id: "B", text: "['pie', 'apple', 'banana']" },
              { id: "C", text: "['banana', 'apple', 'pie']" },
              { id: "D", text: "[3, 5, 6]" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `key=len` sắp xếp tăng dần theo độ dài chuỗi: `'pie'` (3), `'apple'` (5), `'banana'` (6)."
          },
          {
            id: "pds-01-q26",
            prompt: "Which standard library module in Python is best suited for counting element frequencies in a list?",
            options: [
              { id: "A", text: "collections.Counter" },
              { id: "B", text: "math.count" },
              { id: "C", text: "os.Counter" },
              { id: "D", text: "sys.freq" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `collections.Counter` đếm tần suất xuất hiện của từng phần tử trong iterable và cung cấp phương thức `.most_common()` rất tiện lợi."
          },
          {
            id: "pds-01-q27",
            prompt: "What does a Python generator function use instead of `return` to produce values lazily one at a time?",
            options: [
              { id: "A", text: "emit" },
              { id: "B", text: "yield" },
              { id: "C", text: "generate" },
              { id: "D", text: "next" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Từ khóa `yield` biến hàm thành generator, sinh giá trị theo yêu cầu (lazy evaluation) giúp tiết kiệm bộ nhớ khi xử lý dữ liệu lớn."
          },
          {
            id: "pds-01-q28",
            prompt: "What is the output of `type((5))` vs `type((5,))` in Python?",
            options: [
              { id: "A", text: "tuple and tuple" },
              { id: "B", text: "int and tuple" },
              { id: "C", text: "int and int" },
              { id: "D", text: "SyntaxError" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `(5)` chỉ là số nguyên `5` trong ngoặc tròn (`int`). Muốn tạo tuple 1 phần tử bắt buộc phải có dấu phẩy: `(5,)`."
          },
          {
            id: "pds-01-q29",
            prompt: "In Python's `requests` library, which attribute/method parses a JSON HTTP response body into a Python dict?",
            options: [
              { id: "A", text: "response.text()" },
              { id: "B", text: "response.json()" },
              { id: "C", text: "response.parse_json()" },
              { id: "D", text: "response.dict()" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `response.json()` giải mã nội dung JSON từ phản hồi HTTP thành `dict` hoặc `list` Python."
          },
          {
            id: "pds-01-q30",
            prompt: "Which Python library is widely used for parsing HTML documents during web scraping?",
            options: [
              { id: "A", text: "BeautifulSoup (bs4)" },
              { id: "B", text: "NumPy" },
              { id: "C", text: "Scikit-learn" },
              { id: "D", text: "Pickle" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `BeautifulSoup` (`from bs4 import BeautifulSoup`) là thư viện phổ biến nhất trong Python để phân tích cây HTML/XML và trích xuất dữ liệu web."
          }
        ]
      },
      {
        id: "pds301m-set-02",
        title: "Đề 02: NumPy, Pandas, Data Cleaning & Visualization (30 câu)",
        description: "Ôn trọng tâm mảng NumPy, broadcasting, Pandas DataFrame/Series, loc/iloc, groupby, merge, xử lý dữ liệu thiếu và biểu đồ Matplotlib/Seaborn.",
        durationMinutes: 45,
        questions: [
          {
            id: "pds-02-q01",
            prompt: "What is the main advantage of a NumPy `ndarray` over a standard Python `list` for numerical computation?",
            options: [
              { id: "A", text: "It can store mixed data types more flexibly" },
              { id: "B", text: "It stores homogeneous data in contiguous memory and supports fast vectorized operations" },
              { id: "C", text: "It automatically connects to SQL databases" },
              { id: "D", text: "It does not require importing any library" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Mảng NumPy lưu trữ các phần tử cùng kiểu trong vùng nhớ liên tiếp và tính toán vector hóa bằng C bên dưới, nhanh hơn rất nhiều so với vòng lặp Python."
          },
          {
            id: "pds-02-q02",
            prompt: "What is the output of:\n\nimport numpy as np\na = np.array([[1, 2, 3], [4, 5, 6]])\nprint(a.shape, a.ndim)",
            options: [
              { id: "A", text: "(3, 2) 2" },
              { id: "B", text: "(2, 3) 2" },
              { id: "C", text: "(6,) 1" },
              { id: "D", text: "(2, 3) 6" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Mảng có 2 hàng và 3 cột nên `shape` là `(2, 3)`, và là mảng 2 chiều nên `ndim` là `2`."
          },
          {
            id: "pds-02-q03",
            prompt: "What does `np.arange(0, 10, 2)` produce?",
            options: [
              { id: "A", text: "array([0, 2, 4, 6, 8])" },
              { id: "B", text: "array([0, 2, 4, 6, 8, 10])" },
              { id: "C", text: "array([2, 4, 6, 8, 10])" },
              { id: "D", text: "array([0, 5, 10])" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `np.arange(start, stop, step)` không bao gồm giá trị `stop` (`10`), nên tạo `array([0, 2, 4, 6, 8])`."
          },
          {
            id: "pds-02-q04",
            prompt: "What is the difference between `np.arange(0, 10, 2)` and `np.linspace(0, 10, 5)`?",
            options: [
              { id: "A", text: "`linspace` specifies the number of evenly spaced points (including endpoint by default), while `arange` specifies the step size" },
              { id: "B", text: "`arange` includes the stop value, while `linspace` excludes it" },
              { id: "C", text: "They always return identical arrays" },
              { id: "D", text: "`linspace` only works with integers" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `np.linspace(start, stop, num)` tạo đúng `num` điểm cách đều nhau (mặc định gồm cả `stop`), còn `np.arange` dùng bước nhảy `step`."
          },
          {
            id: "pds-02-q05",
            prompt: "In NumPy, what is the result of `np.array([1, 2, 3]) + 10`?",
            options: [
              { id: "A", text: "TypeError" },
              { id: "B", text: "array([1, 2, 3, 10])" },
              { id: "C", text: "array([11, 12, 13])" },
              { id: "D", text: "16" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. Nhờ cơ chế **broadcasting**, số vô hướng `10` được cộng vào từng phần tử của mảng -> `array([11, 12, 13])`."
          },
          {
            id: "pds-02-q06",
            prompt: "In NumPy, given a 2D array `M`, what does `M.sum(axis=0)` compute?",
            options: [
              { id: "A", text: "The sum of all elements in `M`" },
              { id: "B", text: "The sum down each column (collapsing rows)" },
              { id: "C", text: "The sum across each row (collapsing columns)" },
              { id: "D", text: "The diagonal sum" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `axis=0` tính dọc theo chiều hàng (tức là tổng của **từng cột**). `axis=1` tính theo chiều cột (tổng của từng hàng)."
          },
          {
            id: "pds-02-q07",
            prompt: "Which operator or function performs MATRIX MULTIPLICATION (nhân ma trận) in NumPy?",
            options: [
              { id: "A", text: "`A * B`" },
              { id: "B", text: "`A @ B` or `np.dot(A, B)`" },
              { id: "C", text: "`np.multiply(A, B)`" },
              { id: "D", text: "`A ** B`" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `A * B` và `np.multiply` là nhân từng phần tử (element-wise). Nhân ma trận dùng toán tử `@`, `np.matmul(A, B)` hoặc `np.dot(A, B)`."
          },
          {
            id: "pds-02-q08",
            prompt: "What are the two primary data structures in Pandas?",
            options: [
              { id: "A", text: "List and Dictionary" },
              { id: "B", text: "Array and Matrix" },
              { id: "C", text: "Series and DataFrame" },
              { id: "D", text: "Table and Row" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. Hai cấu trúc cốt lõi của Pandas là `Series` (mảng 1 chiều có nhãn index) và `DataFrame` (bảng 2 chiều gồm các cột/hàng có nhãn)."
          },
          {
            id: "pds-02-q09",
            prompt: "Which Pandas function reads a CSV file into a DataFrame?",
            options: [
              { id: "A", text: "pd.load_csv()" },
              { id: "B", text: "pd.read_csv()" },
              { id: "C", text: "pd.open_csv()" },
              { id: "D", text: "pd.from_csv()" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `pd.read_csv('file.csv')` là hàm chuẩn trong Pandas để đọc tệp CSV thành DataFrame."
          },
          {
            id: "pds-02-q10",
            prompt: "What is the key difference between `df.loc[]` and `df.iloc[]` in Pandas?",
            options: [
              { id: "A", text: "`loc` is integer-position based; `iloc` is label-based" },
              { id: "B", text: "`loc` is label-based (inclusive of stop); `iloc` is integer-position based (exclusive of stop)" },
              { id: "C", text: "`loc` only selects rows; `iloc` only selects columns" },
              { id: "D", text: "There is no difference" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `loc` truy cập theo **nhãn** (label, slicing bao gồm cả điểm cuối), còn `iloc` truy cập theo **vị trí số nguyên** (integer location, slicing không gồm điểm cuối)."
          },
          {
            id: "pds-02-q11",
            prompt: "Which method displays summary statistics (count, mean, std, min, quartiles, max) for numeric columns of a DataFrame?",
            options: [
              { id: "A", text: "df.info()" },
              { id: "B", text: "df.head()" },
              { id: "C", text: "df.describe()" },
              { id: "D", text: "df.summary()" }
            ],
            correctOptionIds: ["C"],
            explanation: "**Đáp án đúng: C**. `df.describe()` trả về bảng thống kê mô tả (count, mean, std, min, 25%, 50%, 75%, max). `df.info()` hiển thị kiểu dữ liệu và số lượng giá trị non-null."
          },
          {
            id: "pds-02-q12",
            prompt: "How do you count the number of missing (`NaN`) values in each column of a DataFrame `df`?",
            options: [
              { id: "A", text: "df.isna().sum()" },
              { id: "B", text: "df.count_null()" },
              { id: "C", text: "df.dropna().count()" },
              { id: "D", text: "df.missing()" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `df.isna()` (hoặc `df.isnull()`) tạo bảng Boolean `True`/`False`, gọi `.sum()` sẽ đếm tổng số `True` (giá trị thiếu) trên mỗi cột."
          },
          {
            id: "pds-02-q13",
            prompt: "Which method replaces missing (`NaN`) values in a column `df['age']` with the column's median?",
            options: [
              { id: "A", text: "df['age'].dropna(df['age'].median())" },
              { id: "B", text: "df['age'].fillna(df['age'].median())" },
              { id: "C", text: "df['age'].replace_na('median')" },
              { id: "D", text: "df['age'].impute('median')" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `fillna(value)` dùng để điền các giá trị bị thiếu (`NaN`). Điền bằng `median` thường ít bị ảnh hưởng bởi ngoại lai (outliers) hơn `mean`."
          },
          {
            id: "pds-02-q14",
            prompt: "How do you filter rows in a Pandas DataFrame `df` where `age > 20` AND `score >= 8`?",
            options: [
              { id: "A", text: "df[df['age'] > 20 and df['score'] >= 8]" },
              { id: "B", text: "df[(df['age'] > 20) & (df['score'] >= 8)]" },
              { id: "C", text: "df[age > 20 & score >= 8]" },
              { id: "D", text: "df.filter(age > 20, score >= 8)" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Trong Pandas phải dùng toán tử bitwise `&` (AND), `|` (OR), `~` (NOT) và bọc từng điều kiện trong dấu ngoặc đơn `(...)`."
          },
          {
            id: "pds-02-q15",
            prompt: "What does `df.groupby('department')['salary'].mean()` compute?",
            options: [
              { id: "A", text: "Total salary of the entire company" },
              { id: "B", text: "Average salary for each department" },
              { id: "C", text: "Number of employees in each department" },
              { id: "D", text: "Sorts departments by salary" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `groupby('department')` gom nhóm theo phòng ban, sau đó tính trung bình (`.mean()`) của cột `'salary'` cho từng nhóm."
          },
          {
            id: "pds-02-q16",
            prompt: "Which Pandas function combines two DataFrames based on a common key column, similar to SQL `JOIN`?",
            options: [
              { id: "A", text: "pd.merge()" },
              { id: "B", text: "pd.append()" },
              { id: "C", text: "pd.pivot()" },
              { id: "D", text: "pd.melt()" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `pd.merge(df1, df2, on='id', how='inner'|'left'|'right'|'outer')` thực hiện nối bảng theo khóa giống SQL JOIN."
          },
          {
            id: "pds-02-q17",
            prompt: "How do you remove duplicate rows from a DataFrame `df`?",
            options: [
              { id: "A", text: "df.unique()" },
              { id: "B", text: "df.drop_duplicates()" },
              { id: "C", text: "df.remove_dup()" },
              { id: "D", text: "df.distinct()" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `df.drop_duplicates()` loại bỏ các dòng trùng lặp (có thể truyền `subset=['col']` để xét trùng theo cột cụ thể)."
          },
          {
            id: "pds-02-q18",
            prompt: "What does `df['city'].value_counts()` return?",
            options: [
              { id: "A", text: "The total number of rows in `df`" },
              { id: "B", text: "A Series containing counts of each unique value in `city`, sorted descending" },
              { id: "C", text: "A list of unique city names" },
              { id: "D", text: "The average length of city names" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `value_counts()` đếm tần suất xuất hiện của từng giá trị duy nhất trong Series và mặc định sắp xếp giảm dần."
          },
          {
            id: "pds-02-q19",
            prompt: "Which method converts a column of date strings (e.g., `'2026-12-01'`) into Pandas datetime objects?",
            options: [
              { id: "A", text: "pd.to_datetime(df['date'])" },
              { id: "B", text: "df['date'].as_date()" },
              { id: "C", text: "pd.parse_date(df['date'])" },
              { id: "D", text: "df['date'].str.date()" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `pd.to_datetime()` chuyển chuỗi ngày tháng sang kiểu `datetime64`, sau đó có thể trích xuất `.dt.year`, `.dt.month`, `.dt.day`."
          },
          {
            id: "pds-02-q20",
            prompt: "Which chart type is BEST suited for showing the relationship (correlation) between TWO continuous numerical variables?",
            options: [
              { id: "A", text: "Pie chart" },
              { id: "B", text: "Scatter plot" },
              { id: "C", text: "Bar chart" },
              { id: "D", text: "Histogram" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Biểu đồ phân tán (**Scatter plot**) biểu diễn cặp giá trị `(x, y)` của hai biến liên tục, giúp thấy rõ xu hướng tương quan và ngoại lai."
          },
          {
            id: "pds-02-q21",
            prompt: "Which chart is BEST for visualizing the distribution (frequency shape) of a SINGLE continuous numerical variable?",
            options: [
              { id: "A", text: "Histogram" },
              { id: "B", text: "Pie chart" },
              { id: "C", text: "Line chart of categories" },
              { id: "D", text: "Stacked bar chart" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. **Histogram** chia dữ liệu liên tục thành các khoảng (bins) và thể hiện tần suất xuất hiện của từng khoảng."
          },
          {
            id: "pds-02-q22",
            prompt: "What does a Box Plot (biểu đồ hộp) clearly display?",
            options: [
              { id: "A", text: "Only the mean and standard deviation" },
              { id: "B", text: "Median, quartiles (Q1, Q3), IQR, whiskers, and potential outliers" },
              { id: "C", text: "Time-series trend over years" },
              { id: "D", text: "Exact frequency of every individual value" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Box Plot hiển thị trung vị (median), tứ phân vị Q1–Q3 (IQR), râu (whiskers) và các điểm ngoại lai (outliers) rất trực quan."
          },
          {
            id: "pds-02-q23",
            prompt: "In Matplotlib (`import matplotlib.pyplot as plt`), which function creates a grid of multiple plots in one figure?",
            options: [
              { id: "A", text: "plt.subplots(nrows, ncols)" },
              { id: "B", text: "plt.multiplot()" },
              { id: "C", text: "plt.grid_charts()" },
              { id: "D", text: "plt.split()" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. `fig, axes = plt.subplots(nrows, ncols)` tạo một Figure chứa nhiều biểu đồ con (Axes) theo dạng lưới."
          },
          {
            id: "pds-02-q24",
            prompt: "Which Seaborn function is commonly used to visualize a correlation matrix (`df.corr()`)?",
            options: [
              { id: "A", text: "sns.lineplot()" },
              { id: "B", text: "sns.heatmap()" },
              { id: "C", text: "sns.barplot()" },
              { id: "D", text: "sns.countplot()" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `sns.heatmap(df.corr(), annot=True)` biểu diễn ma trận tương quan bằng thang màu giúp nhận diện nhanh các cặp biến tương quan mạnh."
          },
          {
            id: "pds-02-q25",
            prompt: "According to the IQR rule for outlier detection, a data point is typically considered an outlier if it lies:",
            options: [
              { id: "A", text: "Outside [Q1 - 1.5*IQR, Q3 + 1.5*IQR]" },
              { id: "B", text: "Outside [Q1, Q3]" },
              { id: "C", text: "Outside [mean - 0.5*std, mean + 0.5*std]" },
              { id: "D", text: "Below the median" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. Theo quy tắc Tukey (IQR = Q3 - Q1), giá trị nhỏ hơn `Q1 - 1.5 * IQR` hoặc lớn hơn `Q3 + 1.5 * IQR` được xem là ngoại lai (outlier)."
          },
          {
            id: "pds-02-q26",
            prompt: "What does `pd.get_dummies(df['color'])` perform in data preprocessing?",
            options: [
              { id: "A", text: "Fills missing values with random numbers" },
              { id: "B", text: "One-hot encodes a categorical column into binary indicator columns" },
              { id: "C", text: "Normalizes values between 0 and 1" },
              { id: "D", text: "Removes text columns from the DataFrame" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `pd.get_dummies()` thực hiện One-Hot Encoding, chuyển cột phân loại (categorical) thành các cột nhị phân `0/1` để đưa vào mô hình học máy."
          },
          {
            id: "pds-02-q27",
            prompt: "What is the difference between Min-Max Normalization and Z-Score Standardization?",
            options: [
              { id: "A", text: "Min-Max scales data to a fixed range (typically [0, 1]); Z-Score centers data to mean=0 and std=1" },
              { id: "B", text: "Min-Max centers data to mean=0; Z-Score scales to [0, 1]" },
              { id: "C", text: "Both produce the exact same numbers" },
              { id: "D", text: "Z-Score can only be used on categorical data" }
            ],
            correctOptionIds: ["A"],
            explanation: "**Đáp án đúng: A**. Min-Max đưa dữ liệu về `[0, 1]` bằng `(x - min)/(max - min)`, còn Z-Score chuẩn hóa về phân phối có trung bình 0 và độ lệch chuẩn 1 bằng `(x - mean)/std`."
          },
          {
            id: "pds-02-q28",
            prompt: "What does `df.sort_values(by='price', ascending=False)` do?",
            options: [
              { id: "A", text: "Sorts the DataFrame by `price` from lowest to highest" },
              { id: "B", text: "Sorts the DataFrame by `price` from highest to lowest" },
              { id: "C", text: "Drops the `price` column" },
              { id: "D", text: "Sorts columns alphabetically" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `ascending=False` sắp xếp giảm dần (từ giá cao nhất đến thấp nhất)."
          },
          {
            id: "pds-02-q29",
            prompt: "In Pandas, what does `df.drop(columns=['temp'], inplace=False)` do?",
            options: [
              { id: "A", text: "Modifies `df` directly and returns None" },
              { id: "B", text: "Returns a new DataFrame without `'temp'` and leaves original `df` unchanged" },
              { id: "C", text: "Deletes the row labeled `'temp'`" },
              { id: "D", text: "Raises an error because `inplace` must be True" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. Với `inplace=False` (mặc định), `drop()` trả về một DataFrame mới đã bỏ cột `'temp'` mà không thay đổi `df` gốc."
          },
          {
            id: "pds-02-q30",
            prompt: "What is the purpose of `df.pivot_table(index='region', columns='year', values='sales', aggfunc='sum')`?",
            options: [
              { id: "A", text: "To plot a pie chart of sales" },
              { id: "B", text: "To reshape and summarize total sales by region (rows) and year (columns)" },
              { id: "C", text: "To export the DataFrame to Excel" },
              { id: "D", text: "To remove missing values in `sales`" }
            ],
            correctOptionIds: ["B"],
            explanation: "**Đáp án đúng: B**. `pivot_table` xoay và tổng hợp dữ liệu thành bảng chéo (giống Pivot Table trong Excel) theo hàng `region`, cột `year`, tính tổng `sales`."
          }
        ]
      }
    ]
  }
]);
