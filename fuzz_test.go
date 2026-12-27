package main

import (
	"testing"
	"unicode/utf8"

	"github.com/goccy/go-json"
)

func FuzzJSONRoundTrip(f *testing.F) {
	f.Add("moo")
	f.Add("")
	f.Add("test\n世界")

	f.Fuzz(func(t *testing.T, input string) {
		if !utf8.ValidString(input) {
			return
		}

		encoded, err := json.Marshal(input)
		if err != nil {
			t.Fatal(err)
		}

		var decoded string
		if err := json.Unmarshal(encoded, &decoded); err != nil {
			t.Fatal(err)
		}

		if decoded != input {
			t.Fatalf("round trip: got %q, want %q", decoded, input)
		}
	})
}
