#!/bin/bash
cd "$(dirname "$0")" || exit 1
if [[ $1 != --demo ]]; then
 read -rs -p 'Sign-Speak secret key (hidden): ' SIGN_SPEAK_API_KEY
 echo
 export SIGN_SPEAK_API_KEY
fi
exec node server.mjs "$@"
