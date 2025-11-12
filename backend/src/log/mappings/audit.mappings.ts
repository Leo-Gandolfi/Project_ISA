export enum Action {
    VAGA_CRIADA = 'Vaga criada',
    RESTRICAO_DE_ACESSO_ADICIONADA = 'Restrição de acesso adicionada',
    STATUS_CANDIDATO_ATUALIZADO = 'Status do candidato atualizado',
    CURRICULO_CRIADO = 'Currículo criado',
    ENTREVISTA_AGENDADA = 'Entrevista agendada'
}

type MessageArgs = {
    [Action.VAGA_CRIADA]: [jobTitle: string];
    [Action.RESTRICAO_DE_ACESSO_ADICIONADA]: [targetName: string, jobTitle: string];
    [Action.STATUS_CANDIDATO_ATUALIZADO]: [candidateName: string, from: string, to: string];
    [Action.CURRICULO_CRIADO]: [resumeName: string];
    [Action.ENTREVISTA_AGENDADA]: [candidateName: string];
};

type KeyAliasMap = {
    VAGA_CRIADA: Action.VAGA_CRIADA;
    RESTRICAO_DE_ACESSO_ADICIONADA: Action.RESTRICAO_DE_ACESSO_ADICIONADA;
    STATUS_CANDIDATO_ATUALIZADO: Action.STATUS_CANDIDATO_ATUALIZADO;
    CURRICULO_CRIADO: Action.CURRICULO_CRIADO;
    ENTREVISTA_AGENDADA: Action.ENTREVISTA_AGENDADA;
};

type MessageBySymbolic = {
    [K in keyof KeyAliasMap]: (...args: MessageArgs[KeyAliasMap[K]]) => string;
};

const _MessageBase: MessageBySymbolic = {
    VAGA_CRIADA: (jobTitle) =>
        `Criou a vaga ${jobTitle}`,

    RESTRICAO_DE_ACESSO_ADICIONADA: (targetName, jobTitle) =>
        `Adicionou uma restrição de acesso de ${targetName} à vaga ${jobTitle}`,

    STATUS_CANDIDATO_ATUALIZADO: (candidateName, from, to) =>
        `Atualizou o status do candidato ${candidateName} de ${from} para ${to} na Triagem`,

    CURRICULO_CRIADO: (resumeName) =>
        `Criou um currículo com o nome ${resumeName}`,

    ENTREVISTA_AGENDADA: (candidateName) =>
        `Agendou uma entrevista com o candidato ${candidateName}`
};

export const Message = {
    ..._MessageBase,

    [Action.VAGA_CRIADA]: _MessageBase.VAGA_CRIADA,
    [Action.RESTRICAO_DE_ACESSO_ADICIONADA]: _MessageBase.RESTRICAO_DE_ACESSO_ADICIONADA,
    [Action.STATUS_CANDIDATO_ATUALIZADO]: _MessageBase.STATUS_CANDIDATO_ATUALIZADO,
    [Action.CURRICULO_CRIADO]: _MessageBase.CURRICULO_CRIADO,
    [Action.ENTREVISTA_AGENDADA]: _MessageBase.ENTREVISTA_AGENDADA
} as const satisfies MessageBySymbolic & { [K in Action]: (...args: MessageArgs[K]) => string };
