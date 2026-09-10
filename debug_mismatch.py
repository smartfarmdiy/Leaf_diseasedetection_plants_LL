import re

def find_mismatched_brackets(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Let's count open vs close brackets for the whole activeTab block
    # Let's target the code between line 10340 and 12600
    lines = content.splitlines()
    
    stack = []
    for idx, line in enumerate(lines[10340:11650], start=10341):
        # We want to trace JSX tags and curly braces
        # Let's extract tags like <motion.div>, <div>, </motion.div>, </div>
        # and curly braces { and }
        
        # A simple tokenization for tags and braces
        tokens = re.findall(r'<\/?[a-zA-Z0-9\.]+(?:\s+[^>]*?)?>|\{|\}', line)
        for token in tokens:
            if token == '{':
                stack.append(('{', idx, line.strip()))
            elif token == '}':
                if not stack:
                    print(f"Extra close brace '}}' at line {idx}: {line.strip()}")
                else:
                    top_type, top_idx, top_line = stack[-1]
                    if top_type == '{':
                        stack.pop()
                    else:
                        print(f"Brace mismatch: '}}' at line {idx} matches '{top_type}' from line {top_idx}")
            elif token.startswith('</'):
                # Closing tag
                tag_name = token[2:-1].strip().split()[0]
                # Find matching opening tag on stack
                matched = False
                temp_stack = []
                while stack:
                    top_type, top_idx, top_line = stack.pop()
                    if top_type.startswith('<') and not top_type.startswith('</'):
                        open_tag_name = top_type[1:].strip().split()[0]
                        # Remove trailing '>' or self-closing '/'
                        if open_tag_name.endswith('/'):
                            # Self closing
                            continue
                        open_tag_name = open_tag_name.rstrip('>')
                        if open_tag_name == tag_name:
                            matched = True
                            break
                        else:
                            temp_stack.append((top_type, top_idx, top_line))
                    else:
                        temp_stack.append((top_type, top_idx, top_line))
                
                if not matched:
                    print(f"Mismatched closing tag '{token}' at line {idx}: {line.strip()}")
                    # Restore stack
                    stack.extend(reversed(temp_stack))
                else:
                    # Restore other items
                    stack.extend(reversed(temp_stack))
            elif token.startswith('<') and not token.endswith('/>') and not token.startswith('<?') and not token.startswith('<!'):
                # Opening tag (ignoring self-closing tags)
                # Check if it's self closing like <input ... />
                if not token.endswith('/>') and not re.search(r'\/\s*>$', token):
                    tag_name = token[1:].strip().split()[0].rstrip('>')
                    if not tag_name.startswith('/') and tag_name not in ['img', 'input', 'br', 'hr', 'meta', 'link']:
                        stack.append((token, idx, line.strip()))
                        
    print("\n--- Remaining unclosed elements on stack ---")
    for item in stack:
        print(f"Line {item[1]}: {item[0]} -> {item[2][:60]}")

find_mismatched_brackets('src/App.tsx')
