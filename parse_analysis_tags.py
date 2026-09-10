import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Let's extract the analysis block from line 10836 to 11573
lines = content.splitlines()
analysis_lines = lines[10835:11573]  # line 10836 (index 10835) to 11573 (index 11572)

full_text = "\n".join(analysis_lines)

# Strip out comments
full_text = re.sub(r'/\*.*?\*/', '', full_text, flags=re.DOTALL)
full_text = re.sub(r'//.*?\n', '\n', full_text)

idx = 0
n = len(full_text)
tags = []

line_no = 10836

while idx < n:
    char = full_text[idx]
    if char == '\n':
        line_no += 1
        idx += 1
        continue
        
    if char == '<':
        # Check if it is a tag or just a less-than comparison (e.g., i < length)
        match = re.match(r'^<([/?[a-zA-Z][a-zA-Z0-9\-\.\:]*)', full_text[idx:])
        if match:
            tag_name_raw = match.group(1)
            # Find the closing > of the tag, taking care of strings inside the tag
            tag_end_idx = idx
            in_q = None
            while tag_end_idx < n:
                c = full_text[tag_end_idx]
                if in_q:
                    if c == in_q:
                        in_q = None
                elif c in ['"', "'", '`']:
                    in_q = c
                elif c == '>':
                    break
                tag_end_idx += 1
                
            tag_text = full_text[idx : tag_end_idx + 1]
            tags.append((tag_text, line_no))
            idx = tag_end_idx + 1
            continue
            
    idx += 1

# Now let's trace the tags stack
stack = []
for tag, line in tags:
    # Check if self-closing
    if tag.endswith('/>') or tag.startswith('<img') or tag.startswith('<input') or tag.startswith('<br') or tag.startswith('<hr'):
        continue
    # Check if closing tag
    if tag.startswith('</'):
        tag_name = tag[2:-1].strip().split()[0].rstrip('>')
        if stack:
            top_tag, top_line = stack[-1]
            top_name = top_tag[1:].strip().split()[0].rstrip('>')
            if top_name == tag_name:
                stack.pop()
            else:
                print(f"Mismatched closing tag {tag} at line {line} (expected close for {top_name} from line {top_line})")
        else:
            print(f"Extra closing tag {tag} at line {line}")
    else:
        # Opening tag
        tag_name = tag[1:].strip().split()[0].rstrip('>')
        # Filter out generics like Record<... or Array<...
        if tag_name in ['Record', 'Array', 'string', 'number', 'any']:
            continue
        stack.append((tag, line))

print("\n--- Remaining unclosed tags ---")
for tag, line in stack:
    print(f"Line {line}: {tag[:50]}")
