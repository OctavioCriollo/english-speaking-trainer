from resources import resource_key

def test_order_independent():
    assert resource_key("speech",{"text":"hello","voice":"a"}) == resource_key("speech",{"voice":"a","text":"hello"})

def test_voice_invalidates():
    assert resource_key("speech",{"text":"hello","voice":"a"}) != resource_key("speech",{"text":"hello","voice":"b"})

def test_version_invalidates():
    assert resource_key("speech",{},"1") != resource_key("speech",{},"2")

def test_label_does_not_invalidate_speech():
    def speech(turn):
        return resource_key("speech",{"text":turn["text"],"voice":turn["voice"]})
    assert speech({"text":"hello","voice":"a","label":"Greeting"}) == speech({"text":"hello","voice":"a","label":"Introduction"})
