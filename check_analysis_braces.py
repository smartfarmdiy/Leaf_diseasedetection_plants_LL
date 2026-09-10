with open('src/App.tsx', 'r', encoding='utf-8') as f:
    lines = f.readlines()

# We trace from line 11150 (index 11149) up to 11568 (index 11567)
code_block = "".join(lines[11149:11568])

idx = 0
n = len(code_block)
brace_stack = []
line_no = 11150

in_single_quote = False
in_double_quote = False
in_template_literal = False
in_line_comment = False
in_block_comment = False

while idx < n:
    char = code_block[idx]
    
    if char == '\n':
        line_no += 1
        
    if in_line_comment:
        if char == '\n':
            in_line_comment = False
    elif in_block_comment:
        if char == '/' and idx > 0 and code_block[idx-1] == '*':
            in_block_comment = False
    elif in_single_quote:
        if char == "'" and code_block[idx-1] != '\\':
            in_single_quote = False
    elif in_double_quote:
        if char == '"' and code_block[idx-1] != '\\':
            in_double_quote = False
    elif in_template_literal:
        if char == '`' and code_block[idx-1] != '\\':
            in_template_literal = False
    else:
        # Check for start of comments/strings
        if char == '/' and idx + 1 < n and code_block[idx+1] == '/':
            in_line_comment = True
            idx += 1
        elif char == '/' and idx + 1 < n and code_block[idx+1] == '*':
            in_block_comment = True
            idx += 1
        elif char == "'":
            in_single_quote = True
        elif char == '"':
            in_double_quote = True
        elif char == '`':
            in_template_literal = True
        elif char == '{':
            brace_stack.append(line_no)
        elif char == '}':
            if not brace_stack:
                print(f"Mismatched close brace '}}' at line {line_no}")
            else:
                brace_stack.pop()

    idx += 1

print("--- Remaining open braces ---")
for line in brace_stack:
    print(f"Open brace at line {line}")
