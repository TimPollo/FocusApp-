/* Shared workout catalog, stable indices used by FitPlan. */
window.GYM_PLAN = {
  "version": "2026-12-28-v11",
  "name": "Fitnesskeller – Brustfokus",
  "rules": [
    "Maximal 2 Arbeitssätze pro Übung; bei wenig Energie ist 1 Satz ausreichend.",
    "Einseitige Übungen: Angaben pro Seite.",
    "Aufwärmsätze zählen separat.",
    "Mehrgelenksübungen meist 2–3 RIR, Isolationen 1–2 RIR; keine erzwungenen Wiederholungen."
  ],
  "exercises": {
    "db-flat-bench-press": {
      "label": "Kurzhantel-Bankdrücken auf Flachbank",
      "cues": [
        "Flachbank 0°. Füße fest am Boden, Schulterblätter ruhig am Polster.",
        "Unterarme unten senkrecht halten. Beide Hanteln auf derselben Höhe über der mittleren Brust stoppen.",
        "Kontrolliert hochdrücken und schmerzfrei absenken."
      ],
      "dbIndex": 20,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "incline-cable-fly": {
      "label": "Kabel-Flys liegend auf Schrägbank",
      "cues": [
        "Lehne als Startwert 30° zur Waagerechten. Bank mittig zwischen den tiefen Rollen ausrichten.",
        "Ellbogenwinkel im Bogen beibehalten. Die Griffe über der oberen Brust zusammenführen, ohne die Schultern vorzurollen.",
        "Freien Seilweg und gute Erreichbarkeit vor Beginn prüfen."
      ],
      "dbIndex": 21,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "lat-pulldown": {
      "label": "Latzug sitzend mit Zugstange",
      "cues": [
        "Oberschenkelpolster knapp anlegen. Füße flach, Oberkörper etwa 10–15° zurückgeneigt.",
        "Stange vor dem Kopf zur oberen Brust führen. Beim Hochlassen den Oberkörper ruhig halten.",
        "Bis zur Montage: einarmiger Latzug im Halbkniestand mit Einzelgriff."
      ],
      "dbIndex": 22,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "chest-supported-cable-row": {
      "label": "Kabelrudern an Schrägbank, brustgestützt mit Ergo-Griff",
      "cues": [
        "Lehne zunächst 45° zur Waagerechten. Brust am Polster, tiefe Rolle mittig davor.",
        "Griff zu den unteren Rippen ziehen und kurz stoppen. Die Brust bleibt auch beim Vorlassen am Polster.",
        "Rumpf ruhig halten und Schwung vermeiden."
      ],
      "dbIndex": 23,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "cuffed-lateral-raise": {
      "label": "Kabel-Seitheben mit Manschette und gebeugtem Arm",
      "unilateral": true,
      "cues": [
        "Rolle unter Hüfthöhe. Manschette fest anlegen und den Ellbogen etwa 60–90° beugen.",
        "Ellbogen leicht vor dem Körper bis ungefähr Schulterhöhe führen. Schulter und Hüfte bleiben ruhig.",
        "Mit freier Hand abstützen, Last reduzieren und vor starkem Schulterhochziehen stoppen."
      ],
      "dbIndex": 24,
      "rule": {
        "min": 12,
        "max": 20,
        "increaseAt": 21,
        "reduceBelow": 6
      }
    },
    "db-reverse-fly": {
      "label": "Kurzhantel-Reverse-Flys bäuchlings auf Schrägbank",
      "cues": [
        "Lehne zunächst 30° zur Waagerechten. Brust ablegen und Füße breit aufstellen.",
        "Die Ellbogen seitlich auseinanderführen. Bleibt die Brust auf der Bank, kommt der Schwung nicht aus dem Rücken.",
        "Kopf neutral, Schultern nicht hochziehen, langsam absenken."
      ],
      "dbIndex": 25,
      "rule": {
        "min": 12,
        "max": 20,
        "increaseAt": 21,
        "reduceBelow": 6
      }
    },
    "seated-bayesian-curl": {
      "label": "Sitzender einarmiger Cable Stretch Curl (Einzelgriff)",
      "unilateral": true,
      "cues": [
        "Rückenlehne zunächst 75° zur Waagerechten. Die tiefe Rolle liegt hinter dem arbeitenden Arm.",
        "Oberarm leicht hinter dem Rumpf halten. Beim Beugen den Ellbogen nicht nach vorn schieben.",
        "Langsam in angenehme Dehnung zurück; bei störender Lehne stehend ausführen."
      ],
      "dbIndex": 26,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "cable-rope-hammer-curl": {
      "label": "Hammer Curls stehend am tiefen Kabelseil",
      "cues": [
        "Tiefes Seil, Daumen nach oben. Knie locker und Ellbogen neben den Rippen halten.",
        "Nur die Unterarme bewegen. Beim Senken die Hüfte unter dem Brustkorb halten.",
        "Kontrolliert absenken und Schwung vermeiden."
      ],
      "dbIndex": 27,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "seated-overhead-rope-extension": {
      "label": "Sitzendes Überkopf-Trizepsstrecken am Kabelseil",
      "cues": [
        "Lehne zunächst 80° zur Waagerechten. Rücken zum Turm, Seil hinter dem Kopf.",
        "Rippen unten halten. Die Ellbogen bleiben beim Strecken möglichst am selben Punkt.",
        "Falls die Bank rutscht, im stabilen Ausfallschritt arbeiten."
      ],
      "dbIndex": 28,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "unilateral-prone-leg-curl": {
      "label": "Einbeiniger Leg Curl liegend am TrainHard-Modul",
      "unilateral": true,
      "warmup": "1 sehr leichter Erwärmungssatz × 15–20 je Seite vor den Arbeitssätzen",
      "cues": [
        "Bank flach bei 0°, sofern das Modul dafür vorgesehen ist. Knie an der Drehachse ausrichten und Polster über der Ferse einstellen.",
        "Ferse zum Gesäß führen. Sobald die Hüfte vom Polster abhebt, den Bewegungsweg verkürzen und die Rückbewegung bremsen.",
        "Am Samstag etwa 3 Wiederholungen im Tank lassen für Belt Squat und RDL."
      ],
      "dbIndex": 29,
      "rule": {
        "min": 12,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "belt-squat": {
      "label": "Pendulum-ähnlicher Belt Squat mit Gewichtsgurt",
      "cues": [
        "Nur eine für die Last freigegebene, rutschfeste Standfläche verwenden. Gurt mittig befestigen.",
        "Beim Absenken Knie in Zehenrichtung führen. Am tiefsten kontrollierbaren Punkt ohne Federn über den ganzen Fuß aufstehen.",
        "Aufbau und Bank als Standplattform müssen freigegeben sein. Bis dahin abgestützter Kurzhantel-Split-Squat."
      ],
      "dbIndex": 30,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "unilateral-leg-extension": {
      "label": "Einbeiniger Beinstrecker sitzend am TrainHard-Modul",
      "unilateral": true,
      "cues": [
        "Lehne zunächst 85° zur Waagerechten, sofern das Modul dies erlaubt. Knieachse und Drehpunkt müssen auf einer Höhe sein.",
        "Oben kurz halten, dann kontrolliert senken. Becken und Oberschenkel bleiben auf der Sitzfläche.",
        "Hüfte am Sitz halten."
      ],
      "dbIndex": 31,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "calf-raise-block": {
      "label": "Wadenheben am festen Block mit Rack-Abstützung",
      "cues": [
        "Vorfüße sicher auf dem festen Block auflegen, Füße parallel. Am Rack abstützen.",
        "Oben eine Sekunde halten. Fersen langsam absenken und unten ohne Federn umkehren.",
        "Gewichtsgurt nur bei ausreichendem freiem Weg für Last und Gurt verwenden."
      ],
      "dbIndex": 32,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "kneeling-cable-crunch": {
      "label": "Kniender Kabelcrunch am hohen Seil",
      "cues": [
        "Unter der hohen Rolle knien. Seil neben dem Kopf halten und die Hüfte über den Knien lassen.",
        "Rippen zum Becken rollen. Der Abstand zwischen Gesäß und Fersen bleibt gleich.",
        "Hüfte ruhig halten."
      ],
      "dbIndex": 33,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "db-incline-bench-press": {
      "label": "Kurzhantel-Schrägbankdrücken (20–35°)",
      "cues": [
        "Lehne zunächst 30° zur Waagerechten. Füße fest aufstellen, Schulterblätter stabilisieren.",
        "Hanteln neben die obere Brust senken. Handgelenke über den Ellbogen halten und beide Seiten gleichzeitig drücken.",
        "Schräg nach oben drücken, Ellbogen in angenehmer Position halten."
      ],
      "dbIndex": 34,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "high-to-low-cable-fly": {
      "label": "High-to-low Kabel-Flys stehend (hohe Rollen)",
      "cues": [
        "Beide Rollen gleich hoch knapp über Kopfhöhe einstellen. Einen Fuß vorsetzen.",
        "Hände vor dem unteren Brustbein zusammenführen. Beim Öffnen den Rumpf ruhig und die Ellbogen leicht gebeugt halten.",
        "Griffe vor dem unteren Brustbein zusammenführen; schmerzfrei öffnen. Optional sitzend an steiler Bank, wenn der Seilweg frei bleibt."
      ],
      "dbIndex": 35,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "cable-spider-curl": {
      "label": "Cable Spider Curls mit Brustauflage auf Schrägbank",
      "cues": [
        "Lehne zunächst 45° zur Waagerechten. Brust auflegen und die tiefe Rolle vor der Bank zentrieren.",
        "Oberarme senkrecht hängen lassen und dort halten. Beim Beugen bleiben die Schultern unten.",
        "Unterarme beugen, oben kurz anspannen, kontrolliert strecken."
      ],
      "dbIndex": 36,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    },
    "barbell-rdl": {
      "label": "Rumänisches Langhantel-Kreuzheben",
      "cues": [
        "Stange dicht vor den Oberschenkeln, Knie leicht gebeugt. Den Rumpf vor jeder Wiederholung anspannen.",
        "Hüfte zurückschieben. Die Stange bleibt dicht am Bein. Stoppen, bevor der Rücken seine Position verändert.",
        "Rücken stabil halten; aus der Hüfte aufrichten."
      ],
      "dbIndex": 37,
      "rule": {
        "min": 6,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "straight-arm-pulldown": {
      "label": "Straight-arm Pulldown am hohen Kabelseil",
      "cues": [
        "Hohe Rolle, einen Schritt zurücktreten. Rumpf leicht nach vorn neigen und Ellbogen leicht beugen.",
        "Seil im Bogen zu den Oberschenkeln ziehen. Den Ellbogenwinkel bis zur Rückkehr beibehalten.",
        "Oberarme im Bogen Richtung Oberschenkel und wieder kontrolliert zurückführen."
      ],
      "dbIndex": 38,
      "rule": {
        "min": 10,
        "max": 15,
        "increaseAt": 16,
        "reduceBelow": 6
      }
    },
    "close-grip-barbell-bench-press": {
      "label": "Enges Langhantel-Bankdrücken auf Flachbank mit Safetys",
      "cues": [
        "Flachbank 0°. Etwa schulterbreit greifen und die Sicherungen vorab mit leerer Stange testen.",
        "Stange zur unteren Brust führen. Unten Handgelenke über den Ellbogen halten und ohne Abprallen drücken.",
        "Kontrollierte Arbeit mit Wiederholungsreserve."
      ],
      "dbIndex": 39,
      "rule": {
        "min": 8,
        "max": 10,
        "increaseAt": 11,
        "reduceBelow": 6
      }
    },
    "standing-barbell-press": {
      "label": "Langhantel-Schulterdrücken im Stehen",
      "cues": [
        "Im Stand aus dem Rack starten. Stange vor den Schultern, Griff knapp außerhalb der Schulterbreite. Deckenfreiheit prüfen.",
        "Gesäß und Bauch anspannen. Stange dicht am Gesicht vorbeidrücken und über der Fußmitte ausrichten. Knie ruhig lassen.",
        "Kopf beim Absenken leicht zurücknehmen. Stange kontrolliert vor die Schultern zurückführen, ohne ins Hohlkreuz auszuweichen."
      ],
      "dbIndex": 41,
      "rule": {
        "min": 8,
        "max": 12,
        "increaseAt": 13,
        "reduceBelow": 6
      }
    }
  },
  "days": [
    {
      "weekday": 2,
      "name": "Dienstag",
      "title": "Oberkörper",
      "workout": [
        {
          "exercise": "db-flat-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "incline-cable-fly",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "lat-pulldown",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "chest-supported-cable-row",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "cuffed-lateral-raise",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "db-reverse-fly",
          "sets": 1,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "seated-bayesian-curl",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cable-rope-hammer-curl",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "seated-overhead-rope-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T1"
    },
    {
      "weekday": 3,
      "name": "Mittwoch",
      "title": "Beine / Quadrizeps",
      "workout": [
        {
          "exercise": "unilateral-prone-leg-curl",
          "sets": 2,
          "reps": [
            12,
            15
          ]
        },
        {
          "exercise": "belt-squat",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "unilateral-leg-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "calf-raise-block",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "kneeling-cable-crunch",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T2"
    },
    {
      "weekday": 5,
      "name": "Freitag",
      "title": "Brust / hintere Schulter / Bizeps",
      "workout": [
        {
          "exercise": "db-incline-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "high-to-low-cable-fly",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "db-reverse-fly",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "seated-bayesian-curl",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cable-spider-curl",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T3"
    },
    {
      "weekday": 6,
      "name": "Samstag",
      "title": "Beine & Bauch",
      "workout": [
        {
          "exercise": "unilateral-prone-leg-curl",
          "sets": 2,
          "reps": [
            12,
            15
          ]
        },
        {
          "exercise": "belt-squat",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "barbell-rdl",
          "sets": 2,
          "reps": [
            6,
            10
          ]
        },
        {
          "exercise": "unilateral-leg-extension",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "calf-raise-block",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "kneeling-cable-crunch",
          "sets": 2,
          "reps": [
            10,
            15
          ]
        }
      ],
      "code": "T4"
    },
    {
      "weekday": 7,
      "name": "Sonntag",
      "title": "Rücken / Trizeps / Schulter",
      "cardio": "Optional 15–20 Min. Radfahren",
      "workout": [
        {
          "exercise": "lat-pulldown",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "chest-supported-cable-row",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "straight-arm-pulldown",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "high-to-low-cable-fly",
          "sets": 1,
          "reps": [
            12,
            15
          ],
          "optional": true
        },
        {
          "exercise": "close-grip-barbell-bench-press",
          "sets": 2,
          "reps": [
            8,
            12
          ]
        },
        {
          "exercise": "seated-overhead-rope-extension",
          "sets": 1,
          "reps": [
            10,
            15
          ]
        },
        {
          "exercise": "cuffed-lateral-raise",
          "sets": 2,
          "reps": [
            12,
            20
          ]
        },
        {
          "exercise": "standing-barbell-press",
          "sets": 1,
          "reps": [
            8,
            12
          ],
          "optional": true
        }
      ],
      "code": "T5"
    }
  ]
};
