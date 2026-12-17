# Fastest Bulk IBAN Checksum Validator in Node

[![make.fun](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![rank](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rinoo9/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)
[![reward](https://make.fun/badge/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/rinoo9/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-bulk-iban-checksum-validator-in-689658c9)

Entry for the make.fun bounty "Fastest Bulk IBAN Checksum Validator in Node".

`main.ts` (plain JavaScript, run as `node main.ts`) reads every
`/input/<id>.in` and writes `/output/<id>.out` with one answer per input
line: `<CC> VALID` or `<CC> INVALID`, where `CC` is the first two
non-space characters upper-cased when both are ASCII letters, else `XX`.

An IBAN counts as valid when, after stripping spaces and upper-casing, it
is 15-34 characters, matches `^[A-Z]{2}[0-9]{2}[A-Z0-9]+$`, and the
ISO 13616 mod-97 check (first four characters moved to the end, letters
mapped A=10..Z=35) leaves remainder 1.

The implementation is a single byte-level pass over the input buffer with
a 256-entry value table and a preallocated output buffer: no string
splitting, no regex, no per-line allocation. Verified byte-identical
against all three public examples in the bounty kit.
