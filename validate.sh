#!/bin/bash
# Validate explanation JSON files against the schema
# Usage: ./validate.sh [file.json] or ./validate.sh (validates all in examples/)

SCHEMA="schema/explanation.schema.json"

# Check if ajv is installed
if ! command -v ajv &> /dev/null; then
    echo "Installing ajv-cli for JSON Schema validation..."
    npm install -g ajv-cli ajv-formats
fi

validate_file() {
    local file="$1"
    echo -n "Validating $file... "

    # Run ajv validation
    if ajv validate -s "$SCHEMA" -d "$file" --spec=draft7 2>/dev/null; then
        echo "✓ PASS"
        return 0
    else
        echo "✗ FAIL"
        # Show detailed errors
        ajv validate -s "$SCHEMA" -d "$file" --spec=draft7 --errors=text 2>&1
        return 1
    fi
}

# Custom checks that JSON Schema can't easily express
custom_checks() {
    local file="$1"
    local errors=0

    # Check exactly one approach has implemented: true
    impl_count=$(jq '[.explanation.blocks[] | select(.type == "comparison") | .content.approaches[] | select(.implemented == true)] | length' "$file" 2>/dev/null)
    if [ "$impl_count" != "1" ]; then
        echo "  ⚠ Custom check failed: Expected exactly 1 approach with 'implemented: true', found $impl_count"
        errors=$((errors + 1))
    fi

    # Check at least one approach has is_optimal: true
    optimal_count=$(jq '[.explanation.blocks[] | select(.type == "comparison") | .content.approaches[] | select(.is_optimal == true)] | length' "$file" 2>/dev/null)
    if [ "$optimal_count" -lt 1 ]; then
        echo "  ⚠ Custom check failed: Expected at least 1 approach with 'is_optimal: true', found $optimal_count"
        errors=$((errors + 1))
    fi

    # Check block orders are sequential starting from 1
    orders=$(jq '[.explanation.blocks[].order] | sort | join(",")' -r "$file" 2>/dev/null)
    expected=$(jq '[.explanation.blocks | length] | .[0] | [range(1; . + 1)] | join(",")' -r "$file" 2>/dev/null)
    if [ "$orders" != "$expected" ]; then
        echo "  ⚠ Custom check failed: Block orders should be sequential (1,2,3,...), got: $orders"
        errors=$((errors + 1))
    fi

    return $errors
}

main() {
    local failed=0
    local passed=0

    if [ -n "$1" ]; then
        # Validate specific file
        files=("$1")
    else
        # Validate all files in examples/
        files=(examples/*.json)
    fi

    echo "========================================"
    echo "  Explanation Schema Validator"
    echo "========================================"
    echo ""

    for file in "${files[@]}"; do
        if [ -f "$file" ]; then
            if validate_file "$file"; then
                custom_checks "$file"
                if [ $? -eq 0 ]; then
                    passed=$((passed + 1))
                else
                    failed=$((failed + 1))
                fi
            else
                failed=$((failed + 1))
            fi
            echo ""
        fi
    done

    echo "========================================"
    echo "  Results: $passed passed, $failed failed"
    echo "========================================"

    [ $failed -eq 0 ]
}

main "$@"
