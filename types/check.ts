function reverseWord(word: string){
    let reversedWord = "";
    for (let i = word.length - 1; i >= 0; i--){

        reversedWord += word[i];
    }

    return reversedWord;
}

function checkAllPalindrome(words: string[]){
    return words.every(word => word === reverseWord(word));
}

console.log(checkAllPalindrome(["racecar", "level", "deified"])); // true
